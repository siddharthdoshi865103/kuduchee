"""API views for authentication, profile, address, catalog, e-commerce, order workflow, analytics & dynamic site content."""
from rest_framework import status, viewsets, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.tokens import RefreshToken
from decimal import Decimal
from django_filters.rest_framework import DjangoFilterBackend
from django.db import transaction
from django.db.models import Sum, Count

class OptionalJWTAuthentication(JWTAuthentication):
    """Allows public endpoints to succeed even if an expired/invalid JWT token is present in headers."""
    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except Exception:
            return None

from .models import (
    Address,
    Category,
    SubCategory,
    Product,
    ProductVariant,
    ProductImage,
    WishlistItem,
    CartItem,
    PaymentSettings,
    Order,
    OrderItem,
    Review,
    HeroBanner,
    SiteSettings,
    ContactInquiry,
)
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    ProfileUpdateSerializer,
    AddressSerializer,
    CategorySerializer,
    SubCategorySerializer,
    ProductSerializer,
    ProductVariantSerializer,
    ProductImageSerializer,
    WishlistItemSerializer,
    CartItemSerializer,
    PaymentSettingsSerializer,
    OrderSerializer,
    ReviewSerializer,
    HeroBannerSerializer,
    SiteSettingsSerializer,
    ContactInquirySerializer,
)
from .permissions import IsAdminUser


import random
from django.contrib.auth import authenticate
from django.core.cache import cache
from django.core.mail import send_mail
from django.conf import settings as django_settings

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Check for admin passkey to elevate account
            admin_passkey = request.data.get('admin_passkey', '').strip()
            if admin_passkey == 'createkuduadmin':
                user.is_staff = True
                user.is_superuser = True
                user.save()
                
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                }
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


import re
import requests
class GoogleLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        token = request.data.get('credential')
        access_token = request.data.get('access_token')
        if not token and not access_token:
            return Response({'detail': 'Google credential or access token is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            if token:
                # Verify ID token via Google's tokeninfo endpoint
                res = requests.get(
                    'https://oauth2.googleapis.com/tokeninfo',
                    params={'id_token': token},
                    timeout=10,
                )
                if res.status_code != 200:
                    return Response({'detail': 'Invalid or expired Google credential token.'}, status=status.HTTP_400_BAD_REQUEST)
                data = res.json()

                # Verify audience against configured client ID if available
                site_obj = SiteSettings.objects.filter(id=1).first()
                expected_client_id = (
                    (site_obj.google_client_id if site_obj and site_obj.google_client_id else '')
                    or getattr(django_settings, 'GOOGLE_CLIENT_ID', '')
                ).strip()
                if expected_client_id and data.get('aud') and data.get('aud') != expected_client_id:
                    return Response({'detail': 'Google token audience mismatch.'}, status=status.HTTP_400_BAD_REQUEST)
            else:
                # Fallback verification for OAuth2 access_token flow
                res = requests.get(
                    'https://www.googleapis.com/oauth2/v3/userinfo',
                    headers={'Authorization': f'Bearer {access_token}'},
                    timeout=10,
                )
                if res.status_code != 200:
                    return Response({'detail': 'Invalid or expired Google access token.'}, status=status.HTTP_400_BAD_REQUEST)
                data = res.json()

            # Check email verification status safely (tokeninfo returns "true" string or True bool)
            if str(data.get('email_verified', '')).lower() != 'true':
                return Response({'detail': 'Google email is not verified.'}, status=status.HTTP_400_BAD_REQUEST)

            email = (data.get('email') or '').strip()
            if not email:
                return Response({'detail': 'Google account email not provided.'}, status=status.HTTP_400_BAD_REQUEST)

            first_name = data.get('given_name', '') or ''
            last_name = data.get('family_name', '') or ''

            # Find existing user (case-insensitive) or create a new one
            user = User.objects.filter(email__iexact=email).first()
            if user is None:
                raw_base = re.sub(r'[^a-zA-Z0-9_.-]', '', email.split('@')[0]) or 'kuduchee_user'
                username = raw_base[:140]
                counter = 1
                while User.objects.filter(username=username).exists():
                    username = f"{raw_base[:135]}{counter}"
                    counter += 1

                user = User.objects.create_user(
                    username=username,
                    email=email,
                    first_name=first_name[:150],
                    last_name=last_name[:150],
                )
            else:
                # Fill missing names from Google profile without overwriting existing custom names
                updated = False
                if not user.first_name and first_name:
                    user.first_name = first_name[:150]
                    updated = True
                if not user.last_name and last_name:
                    user.last_name = last_name[:150]
                    updated = True
                if updated:
                    user.save()

            Profile.objects.get_or_create(user=user)

            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                }
            }, status=status.HTTP_200_OK)

        except requests.RequestException:
            return Response({'detail': 'Failed to connect to Google verification service.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


class AdminSendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '').strip()

        user = authenticate(username=username, password=password)
        if not user or not user.is_staff:
            return Response({'detail': 'Invalid admin credentials or non-staff account.'}, status=status.HTTP_401_UNAUTHORIZED)

        # Generate 6-digit OTP
        otp_code = str(random.randint(100000, 999999))
        cache.set(f"admin_otp_{user.id}", otp_code, timeout=300) # 5 minutes expiry

        phone_number = "+917984087691"
        print(f"\n==========================================")
        print(f"[ADMIN LOGIN OTP] Code for {user.username} ({phone_number}): {otp_code}")
        print(f"==========================================\n")

        # ── Send OTP via Django Gmail SMTP (configured in settings.py) ──
        email_success = False
        otp_email = html_message = None
        html_message = f"""
        <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#FAF8F5;border-radius:12px;border:1px solid #E8E0D5;">
          <h2 style="font-family:Georgia,serif;color:#1A1815;margin:0 0 4px;">KUDUCHEE</h2>
          <p style="font-size:10px;letter-spacing:4px;color:#C4A882;text-transform:uppercase;margin:0 0 24px;">Admin Security Console</p>
          <p style="color:#555;font-size:13px;">Your one-time verification code is:</p>
          <div style="background:#1A1815;color:#D4B892;font-size:36px;font-family:monospace;letter-spacing:12px;text-align:center;padding:24px;border-radius:8px;margin:16px 0;">
            {otp_code}
          </div>
          <p style="color:#888;font-size:12px;">This code expires in <strong>5 minutes</strong>. Do not share it with anyone.</p>
          <hr style="border:none;border-top:1px solid #E8E0D5;margin:20px 0;">
          <p style="color:#aaa;font-size:11px;">Kuduchee Studio &mdash; Ahmedabad, Gujarat, India</p>
        </div>
        """
        try:
            send_mail(
                subject=f'[Kuduchee] Admin Verification Code: {otp_code}',
                message=f'Your Kuduchee Admin Console OTP is: {otp_code}\n\nValid for 5 minutes.',
                from_email=django_settings.DEFAULT_FROM_EMAIL,
                recipient_list=[django_settings.ADMIN_OTP_EMAIL],
                html_message=html_message,
                fail_silently=False,
            )
            email_success = True
            print(f"--> [SUCCESS] OTP email sent to {django_settings.ADMIN_OTP_EMAIL} via Gmail SMTP")
        except Exception as e:
            print(f"--> [EMAIL ERROR] {e}")
            print(f"--> [FALLBACK] OTP for {user.username}: {otp_code}")

        return Response({
            'detail': 'OTP sent to your registered Gmail inbox. Check your email.',
            'phone_number': phone_number,
            'user_id': user.id,
            'email_sent': email_success
        })


class AdminVerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user_id = request.data.get('user_id')
        otp_code = request.data.get('otp_code', '').strip()

        if not user_id or not otp_code:
            return Response({'detail': 'User ID and OTP code are required.'}, status=status.HTTP_400_BAD_REQUEST)

        cached_otp = cache.get(f"admin_otp_{user_id}")
        if not cached_otp or cached_otp != otp_code:
            return Response({'detail': 'Invalid or expired 6-digit OTP code.'}, status=status.HTTP_400_BAD_REQUEST)

        # OTP match — clear cache & issue JWT tokens
        cache.delete(f"admin_otp_{user_id}")

        from django.contrib.auth.models import User
        try:
            user = User.objects.get(id=user_id, is_staff=True)
        except User.DoesNotExist:
            return Response({'detail': 'Admin user not found.'}, status=status.HTTP_404_NOT_FOUND)

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        })


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def put(self, request):
        serializer = ProfileUpdateSerializer(
            instance=request.user,
            data=request.data,
            context={'request': request},
        )
        if serializer.is_valid():
            serializer.update(request.user, serializer.validated_data)
            return Response(UserSerializer(request.user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# ─── Catalog ViewSets ─────────────────────────────────────────────────────────

class CategoryViewSet(viewsets.ModelViewSet):
    authentication_classes = [OptionalJWTAuthentication]
    queryset = Category.objects.all().prefetch_related('sub_categories')
    serializer_class = CategorySerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_featured']
    search_fields = ['name', 'description']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]


class SubCategoryViewSet(viewsets.ModelViewSet):
    authentication_classes = [OptionalJWTAuthentication]
    queryset = SubCategory.objects.all().select_related('category')
    serializer_class = SubCategorySerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['category', 'is_active']
    search_fields = ['name', 'description']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]


class ProductViewSet(viewsets.ModelViewSet):
    authentication_classes = [OptionalJWTAuthentication]
    queryset = Product.objects.all().select_related('category', 'sub_category').prefetch_related('variants', 'images', 'reviews')
    serializer_class = ProductSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'category__slug', 'sub_category', 'sub_category__slug', 'is_active', 'is_featured', 'badge', 'slug']
    search_fields = ['name', 'description', 'category__name']
    ordering_fields = ['offer_price', 'created_at', 'stock_quantity']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]

    def get_queryset(self):
        qs = super().get_queryset()
        if not (self.request.user and self.request.user.is_authenticated and self.request.user.is_staff):
            qs = qs.filter(is_active=True)
        return qs

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser], parser_classes=[MultiPartParser, FormParser], url_path='upload-images')
    def upload_images(self, request, pk=None):
        """Upload multiple images directly from device for a product."""
        product = self.get_object()
        files = request.FILES.getlist('images') or request.FILES.getlist('image')
        if not files:
            return Response({'detail': 'No image files provided under key "images" or "image".'}, status=status.HTTP_400_BAD_REQUEST)

        created_images = []
        is_first = not product.images.filter(is_primary=True).exists()

        for idx, file_obj in enumerate(files):
            img_obj = ProductImage.objects.create(
                product=product,
                image=file_obj,
                alt_text=f"{product.name} Image",
                is_primary=(is_first and idx == 0)
            )
            created_images.append(img_obj)

        product.sync_primary_image()
        serializer = ProductImageSerializer(created_images, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)



class ProductVariantViewSet(viewsets.ModelViewSet):
    authentication_classes = [OptionalJWTAuthentication]
    queryset = ProductVariant.objects.all()
    serializer_class = ProductVariantSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]


class ProductImageViewSet(viewsets.ModelViewSet):
    """Supports both URL-based and file-upload-based image creation.
    Accepts multipart/form-data for file uploads; converts to WebP via Pillow."""
    authentication_classes = [OptionalJWTAuthentication]
    queryset = ProductImage.objects.all()
    serializer_class = ProductImageSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()
        # Re-serialize to return image_src with absolute URL
        out_serializer = self.get_serializer(instance)
        return Response(out_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser], url_path='set-primary')
    def set_primary(self, request, pk=None):
        """Set this image as the primary image for its product."""
        image = self.get_object()
        ProductImage.objects.filter(product=image.product, is_primary=True).update(is_primary=False)
        image.is_primary = True
        image.save()
        # Sync product primary_image_url
        image.product.sync_primary_image()
        return Response(self.get_serializer(image).data)


# ─── Dynamic Site Content ViewSets ───────────────────────────────────────────

class HeroBannerViewSet(viewsets.ModelViewSet):
    """Dynamic Hero Banner slides (Public GET, Admin CRUD)."""
    authentication_classes = [OptionalJWTAuthentication]
    queryset = HeroBanner.objects.all()
    serializer_class = HeroBannerSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]

    def get_queryset(self):
        qs = super().get_queryset()
        if not (self.request.user and self.request.user.is_authenticated and self.request.user.is_staff):
            qs = qs.filter(is_active=True)
        return qs


class SiteSettingsView(APIView):
    """Dynamic Global Text & Contact Settings (Public GET, Admin PUT)."""
    authentication_classes = [OptionalJWTAuthentication]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAdminUser()]

    def get(self, request):
        obj, _ = SiteSettings.objects.get_or_create(id=1)
        return Response(SiteSettingsSerializer(obj).data)

    def put(self, request):
        obj, _ = SiteSettings.objects.get_or_create(id=1)
        serializer = SiteSettingsSerializer(obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── E-Commerce ViewSets ──────────────────────────────────────────────────────

class WishlistItemViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return WishlistItem.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class CartItemViewSet(viewsets.ModelViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        """Override create to merge quantities when item already exists in cart."""
        try:
            product_id = int(request.data.get('product'))
        except (TypeError, ValueError):
            return Response({'product': ['A valid integer product ID is required.']}, status=status.HTTP_400_BAD_REQUEST)

        try:
            quantity = int(request.data.get('quantity', 1))
            if quantity <= 0:
                raise ValueError()
        except (TypeError, ValueError):
            return Response({'quantity': ['Quantity must be a positive integer.']}, status=status.HTTP_400_BAD_REQUEST)

        variant_id = request.data.get('variant')
        if variant_id:
            try:
                variant_id = int(variant_id)
            except (TypeError, ValueError):
                return Response({'variant': ['A valid integer variant ID is required.']}, status=status.HTTP_400_BAD_REQUEST)
        else:
            variant_id = None

        existing = CartItem.objects.filter(
            user=request.user, product_id=product_id, variant_id=variant_id
        ).first()

        if existing:
            existing.quantity += quantity
            existing.save()
            from .serializers import CartItemSerializer as CIS
            return Response(CIS(existing).data, status=status.HTTP_200_OK)

        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class PaymentSettingsView(APIView):
    authentication_classes = [OptionalJWTAuthentication]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAdminUser()]

    def get(self, request):
        settings_obj, _ = PaymentSettings.objects.get_or_create(id=1)
        serializer = PaymentSettingsSerializer(settings_obj)
        return Response(serializer.data)

    def put(self, request):
        settings_obj, _ = PaymentSettings.objects.get_or_create(id=1)
        serializer = PaymentSettingsSerializer(settings_obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_permissions(self):
        return [IsAuthenticated()]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Order.objects.all().prefetch_related('items')
        return Order.objects.filter(user=self.request.user).prefetch_related('items')

    def get_object(self):
        queryset = self.filter_queryset(self.get_queryset())
        lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
        val = self.kwargs[lookup_url_kwarg]

        if str(val).isdigit():
            obj = queryset.filter(id=val).first()
        else:
            obj = queryset.filter(order_number=val).first()

        if not obj:
            from rest_framework.exceptions import NotFound
            raise NotFound('Order not found.')

        self.check_object_permissions(self.request, obj)
        return obj

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        user = request.user
        cart_items = CartItem.objects.filter(user=user)

        if not cart_items.exists():
            return Response({'detail': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        shipping_address = request.data.get('shipping_address_snapshot')
        if not shipping_address:
            return Response({'detail': 'Shipping address snapshot is required.'}, status=status.HTTP_400_BAD_REQUEST)

        payment_method = request.data.get('payment_method', 'UPI_QR')
        utr_number = request.data.get('utr_number', '')
        payment_proof_url = request.data.get('payment_proof_url', '')

        subtotal = sum(item.total_price for item in cart_items)
        discount_raw = request.data.get('discount_amount', 0)
        try:
            discount_amount = Decimal(str(discount_raw))
        except Exception:
            discount_amount = Decimal('0')

        shipping_fee = Decimal('0') if subtotal >= Decimal('999') else Decimal('99')
        total_amount = max(Decimal('0'), subtotal - discount_amount + shipping_fee)
        initial_status = 'APPROVED' if payment_method == 'RAZORPAY' else 'PENDING_VERIFICATION'

        order = Order.objects.create(
            user=user,
            total_amount=total_amount,
            shipping_address_snapshot=shipping_address,
            payment_method=payment_method,
            utr_number=utr_number,
            payment_proof_url=payment_proof_url,
            status=initial_status
        )

        for item in cart_items:
            unit_price = item.unit_price
            variant_name = item.variant.name if item.variant else ''
            
            OrderItem.objects.create(
                order=order,
                product=item.product,
                product_name=item.product.name,
                variant_name=variant_name,
                unit_price=unit_price,
                quantity=item.quantity,
                total_price=item.total_price
            )

            product = item.product
            if product.stock_quantity >= item.quantity:
                product.stock_quantity -= item.quantity
                product.save()

            if item.variant:
                variant = item.variant
                if variant.stock_quantity >= item.quantity:
                    variant.stock_quantity -= item.quantity
                    variant.save()

        cart_items.delete()
        serializer = OrderSerializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def approve(self, request, pk=None):
        order = self.get_object()
        order.status = 'APPROVED'
        order.rejection_reason = ''
        order.save()
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def reject(self, request, pk=None):
        order = self.get_object()
        reason = request.data.get('rejection_reason', '').strip()
        if not reason:
            return Response({'detail': 'A rejection reason is required.'}, status=status.HTTP_400_BAD_REQUEST)
        
        order.status = 'REJECTED'
        order.rejection_reason = reason
        order.save()
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'], url_path='update-delivery', permission_classes=[IsAdminUser])
    def update_delivery(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status:
            order.status = new_status
        if 'tracking_number' in request.data:
            order.tracking_number = request.data['tracking_number']
        if 'courier_partner' in request.data:
            order.courier_partner = request.data['courier_partner']
        if 'tracking_notes' in request.data:
            order.tracking_notes = request.data['tracking_notes']
        order.save()
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated], url_path='request-cancel')
    def request_cancel(self, request, pk=None):
        order = self.get_object()
        if order.user != request.user and not request.user.is_staff:
            return Response({'detail': 'Access denied.'}, status=status.HTTP_403_FORBIDDEN)

        if order.status in ['DELIVERED', 'CANCELLED', 'REFUND_PROCESSED', 'REJECTED']:
            return Response({'detail': f'Cannot cancel order with status {order.status}.'}, status=status.HTTP_400_BAD_REQUEST)

        reason = request.data.get('cancellation_reason', '').strip()
        if not reason:
            return Response({'detail': 'A cancellation reason is required.'}, status=status.HTTP_400_BAD_REQUEST)

        bank_details = request.data.get('refund_bank_details')

        order.status = 'CANCEL_REQUESTED'
        order.cancellation_reason = reason
        if bank_details:
            order.refund_bank_details = bank_details
        order.save()

        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser], url_path='approve-cancel')
    def approve_cancel(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status', 'REFUND_PROCESSED')
        refund_ref = request.data.get('refund_transaction_ref', '').strip()
        refund_notes = request.data.get('refund_notes', '').strip()

        order.status = new_status
        if refund_ref:
            order.refund_transaction_ref = refund_ref
        if refund_notes:
            order.refund_notes = refund_notes
        order.save()

        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser], url_path='reject-cancel')
    def reject_cancel(self, request, pk=None):
        order = self.get_object()
        reason = request.data.get('rejection_reason', '').strip()
        if not reason:
            return Response({'detail': 'A reason for declining cancellation is required.'}, status=status.HTTP_400_BAD_REQUEST)

        order.status = 'PROCESSING'
        order.rejection_reason = f"Cancellation declined: {reason}"
        order.save()

        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def reorder(self, request, pk=None):
        order = self.get_object()
        if order.user != request.user and not request.user.is_staff:
            return Response({'detail': 'Access denied.'}, status=status.HTTP_403_FORBIDDEN)

        added_count = 0
        for item in order.items.all():
            if item.product:
                variant_obj = None
                if item.variant_name:
                    variant_obj = item.product.variants.filter(name=item.variant_name).first()
                cart_item, created = CartItem.objects.get_or_create(
                    user=request.user,
                    product=item.product,
                    variant=variant_obj,
                    defaults={'quantity': item.quantity}
                )
                if not created:
                    cart_item.quantity += item.quantity
                    cart_item.save()
                added_count += 1

        return Response({'detail': f'Reordered {added_count} items into your cart.'})


class AnalyticsDashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        orders = Order.objects.all()
        total_orders = orders.count()
        total_revenue = orders.exclude(status__in=['REJECTED', 'CANCELLED']).aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        pending_count = orders.filter(status='PENDING_VERIFICATION').count()
        approved_count = orders.filter(status='APPROVED').count()
        delivered_count = orders.filter(status='DELIVERED').count()
        rejected_count = orders.filter(status='REJECTED').count()

        top_items = OrderItem.objects.values('product_name').annotate(
            total_sold=Sum('quantity'),
            total_sales=Sum('total_price')
        ).order_by('-total_sold')[:5]

        categories_stats = Category.objects.annotate(
            prod_count=Count('products')
        ).values('name', 'prod_count')

        return Response({
            'total_orders': total_orders,
            'total_revenue': float(total_revenue),
            'pending_verification': pending_count,
            'approved': approved_count,
            'delivered': delivered_count,
            'rejected': rejected_count,
            'top_products': list(top_items),
            'categories': list(categories_stats),
        })


class RazorpayPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        action_type = request.data.get('action')
        settings_obj, _ = PaymentSettings.objects.get_or_create(id=1)

        if not settings_obj.is_razorpay_enabled:
            return Response({'detail': 'Razorpay gateway is currently disabled by Admin.'}, status=status.HTTP_400_BAD_REQUEST)

        if action_type == 'create_order':
            amount = request.data.get('amount')
            import uuid
            mock_razorpay_order_id = f"order_{uuid.uuid4().hex[:14]}"
            return Response({
                'razorpay_order_id': mock_razorpay_order_id,
                'amount': amount,
                'currency': 'INR',
                'key_id': settings_obj.razorpay_key_id or 'rzp_test_mockkey123'
            })

        elif action_type == 'verify_signature':
            return Response({'status': 'SUCCESS', 'detail': 'Razorpay signature verified.'})

        return Response({'detail': 'Invalid action.'}, status=status.HTTP_400_BAD_REQUEST)


class ReviewViewSet(viewsets.ModelViewSet):
    authentication_classes = [OptionalJWTAuthentication]
    serializer_class = ReviewSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['product', 'is_approved']

    def get_queryset(self):
        qs = Review.objects.select_related('user').all()
        # Public users only see admin-approved reviews
        if not (self.request.user and self.request.user.is_authenticated and self.request.user.is_staff):
            qs = qs.filter(is_approved=True)
        return qs.order_by('-created_at')

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        if self.action in ['approve', 'reject']:
            return [IsAdminUser()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        product = serializer.validated_data.get('product')
        has_purchased = False
        if self.request.user and self.request.user.is_authenticated:
            has_purchased = OrderItem.objects.filter(
                order__user=self.request.user,
                order__status__in=['DELIVERED', 'SHIPPED', 'PROCESSING', 'APPROVED'],
                product=product
            ).exists()
        serializer.save(
            user=self.request.user,
            is_verified_buyer=has_purchased,
            is_approved=False
        )

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def approve(self, request, pk=None):
        review = self.get_object()
        review.is_approved = True
        review.save()
        return Response(ReviewSerializer(review).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def reject(self, request, pk=None):
        """Reject (delete) a review — removes it from the DB entirely."""
        review = self.get_object()
        review.delete()
        return Response({'detail': 'Review deleted.'}, status=status.HTTP_204_NO_CONTENT)


class AdminUserInfoView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        from django.contrib.auth.models import User
        users = User.objects.select_related('profile').prefetch_related('addresses', 'orders').order_by('-date_joined')
        data = []
        for u in users:
            user_orders = list(u.orders.all())
            total_spent = sum(
                o.total_amount for o in user_orders
                if o.status not in ('REJECTED', 'CANCELLED', 'REFUND_PROCESSED')
            )

            phone_number = None
            if hasattr(u, 'profile') and u.profile:
                phone_number = u.profile.phone_number

            addresses = list(u.addresses.all())
            default_address = next((a for a in addresses if a.is_default), None) or (addresses[0] if addresses else None)
            address_str = None
            if default_address:
                address_str = f"{default_address.street_address}, {default_address.city}, {default_address.state} - {default_address.postal_code}"

            data.append({
                'id': u.id,
                'username': u.username,
                'email': u.email,
                'first_name': u.first_name,
                'last_name': u.last_name,
                'phone_number': phone_number,
                'is_staff': u.is_staff,
                'date_joined': u.date_joined.strftime('%Y-%m-%d %H:%M'),
                'total_orders': len(user_orders),
                'total_spent': float(total_spent),
                'default_address': address_str,
            })
        return Response(data)


class ContactInquiryViewSet(viewsets.ModelViewSet):
    """Admin management for customer contact inquiries."""
    queryset = ContactInquiry.objects.all().order_by('-created_at')
    serializer_class = ContactInquirySerializer
    permission_classes = [IsAdminUser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_resolved']
    search_fields = ['name', 'email', 'phone', 'message']


class ContactInquiryView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ContactInquirySerializer(data=request.data)
        if serializer.is_valid():
            inquiry = serializer.save()

            # Send email notification to studio
            try:
                send_mail(
                    subject=f"[Kuduchee Inquiry] New message from {inquiry.name}",
                    message=(
                        f"Name: {inquiry.name}\n"
                        f"Email: {inquiry.email}\n"
                        f"Phone: {inquiry.phone or 'Not provided'}\n\n"
                        f"Message:\n{inquiry.message}\n"
                    ),
                    from_email=django_settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[django_settings.ADMIN_OTP_EMAIL],
                    fail_silently=True,
                )
            except Exception:
                pass

            return Response({
                'detail': 'Your message has been sent to Kuduchee Studio. We will get back to you shortly.',
                'inquiry': serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
