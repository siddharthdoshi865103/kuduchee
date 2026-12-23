import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../../context/AuthContext';
import { registerSchema, type RegisterFormData } from '../../../utils/schemas';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ArrowRight, ShieldCheck, FlameKindling, UserPlus } from 'lucide-react';

const BG_IMAGE = 'https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?w=1600&q=85&auto=format';

export const AdminRegister: React.FC = () => {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = React.useState(false);
  const [adminPasskey, setAdminPasskey] = React.useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    if (!adminPasskey || adminPasskey.trim() === '') {
      toast.error('Admin Registration Passkey is required.');
      return;
    }
    try {
      await authRegister({ ...data, admin_passkey: adminPasskey.trim() } as any);
      if (adminPasskey.trim() === 'createkuduadmin') {
        toast.success('Administrator account registered successfully!');
        navigate('/admin/login');
      } else {
        toast.error('Invalid admin registration passkey.');
      }
    } catch (err: any) {
      const errData = err.response?.data;
      if (errData) {
        const messages = Object.values(errData).flat().join(' ');
        toast.error(messages || 'Admin registration failed.');
      } else {
        toast.error('Something went wrong. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-[#2D2D2D] font-sans">
      
      {/* ── BACKGROUND IMAGE & WARM KILN OVERLAYS ── */}
      <div className="absolute inset-0 z-0">
        <img
          src={BG_IMAGE}
          alt="Kuduchee Kiln Studio"
          className="w-full h-full object-cover filter brightness-[0.28] contrast-[1.1]"
        />
        {/* Charcoal dark overlay with warm brass/terracotta accent */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(45,45,45,0.96) 0%, rgba(214,145,81,0.18) 50%, rgba(45,45,45,0.96) 100%)',
          }}
        />
        {/* Soft radial vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_5%,#2D2D2D_90%)]" />
      </div>

      {/* ── AMBIENT FIRE GLOWS (Behind Card) ── */}
      <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full bg-brass/10 blur-[90px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full bg-[#D69151]/10 blur-[100px] pointer-events-none" />

      {/* ── MAIN CONTENT CONTAINER (Z-10) ── */}
      <div className="relative z-10 w-full max-w-[480px] my-8">
        
        {/* Charcoal Admin Card */}
        <div className="bg-[#2D2D2D]/90 backdrop-blur-xl border border-brass/30 rounded-[32px] p-8 md:p-10 shadow-[0_30px_80px_rgba(0,0,0,0.6)] space-y-6 relative overflow-hidden">
          
          {/* Subtle Brass Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brass/60 to-transparent" />

          {/* Logo & Subtitle */}
          <div className="text-center space-y-3">
            <Link to="/" className="inline-block hover:opacity-90 transition-opacity">
              <img src="/kuduchee-logo-transparent.png" alt="Kuduchee Admin" className="h-11 w-auto object-contain mx-auto" />
            </Link>
            <span className="block text-[8px] uppercase tracking-[0.45em] text-brass font-semibold">
              Admin Control Console
            </span>
          </div>

          {/* Form Header */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brass/15 border border-brass/35 text-brass text-[9px] font-bold uppercase tracking-widest">
              <UserPlus className="w-3 h-3" />
              <span>Staff Registry</span>
            </div>
            <h1 className="font-brand text-2xl md:text-3xl text-warm-white tracking-tight font-normal pt-1">
              Create Admin Account
            </h1>
            <p className="text-[11px] text-warm-white/60 leading-relaxed font-light max-w-xs mx-auto">
              Register a new staff/administrator profile. All credentials must be verified.
            </p>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 pt-1" noValidate>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="reg-first-name" className="block text-[9px] font-bold uppercase tracking-widest text-brass">First Name</label>
                <input
                  {...register('first_name')}
                  id="reg-first-name"
                  name="first_name"
                  type="text"
                  placeholder="First name"
                  className="w-full rounded-xl px-4 py-3 text-xs bg-[#EFE8E2]/8 border border-[#EFE8E2]/15 text-warm-white placeholder-[#EFE8E2]/30 focus:outline-none focus:border-brass focus:bg-[#EFE8E2]/12 transition-colors font-light"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="reg-last-name" className="block text-[9px] font-bold uppercase tracking-widest text-brass">Last Name</label>
                <input
                  {...register('last_name')}
                  id="reg-last-name"
                  name="last_name"
                  type="text"
                  placeholder="Last name"
                  className="w-full rounded-xl px-4 py-3 text-xs bg-[#EFE8E2]/8 border border-[#EFE8E2]/15 text-warm-white placeholder-[#EFE8E2]/30 focus:outline-none focus:border-brass focus:bg-[#EFE8E2]/12 transition-colors font-light"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-username" className="block text-[9px] font-bold uppercase tracking-widest text-brass">Username *</label>
              <input
                {...register('username')}
                id="reg-username"
                name="username"
                type="text"
                placeholder="Choose unique username"
                className={`w-full rounded-xl px-4 py-3 text-xs bg-[#EFE8E2]/8 border text-warm-white placeholder-[#EFE8E2]/30 focus:outline-none focus:border-brass focus:bg-[#EFE8E2]/12 transition-colors font-light ${
                  errors.username ? 'border-[#D69151]' : 'border-[#EFE8E2]/15'
                }`}
              />
              {errors.username && (
                <p className="text-[10px] text-[#D69151] font-medium">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-email" className="block text-[9px] font-bold uppercase tracking-widest text-brass">Email Address *</label>
              <input
                {...register('email')}
                id="reg-email"
                name="email"
                type="email"
                placeholder="admin@kuduchee.com"
                className={`w-full rounded-xl px-4 py-3 text-xs bg-[#EFE8E2]/8 border text-warm-white placeholder-[#EFE8E2]/30 focus:outline-none focus:border-brass focus:bg-[#EFE8E2]/12 transition-colors font-light ${
                  errors.email ? 'border-[#D69151]' : 'border-[#EFE8E2]/15'
                }`}
              />
              {errors.email && (
                <p className="text-[10px] text-[#D69151] font-medium">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-password" className="block text-[9px] font-bold uppercase tracking-widest text-brass">Password *</label>
              <div className="relative">
                <input
                  {...register('password')}
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 6 characters"
                  className={`w-full rounded-xl px-4 py-3 text-xs bg-[#EFE8E2]/8 border text-warm-white placeholder-[#EFE8E2]/30 focus:outline-none focus:border-brass focus:bg-[#EFE8E2]/12 transition-colors pr-11 font-light ${
                    errors.password ? 'border-[#D69151]' : 'border-[#EFE8E2]/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-[#EFE8E2]/45 hover:text-[#EFE8E2] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[10px] text-[#D69151] font-medium">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="reg-admin-passkey" className="block text-[9px] font-bold uppercase tracking-widest text-brass">Admin Passkey *</label>
              <input
                id="reg-admin-passkey"
                name="admin_passkey"
                type="password"
                placeholder="Enter admin passkey to verify"
                value={adminPasskey}
                onChange={(e) => setAdminPasskey(e.target.value)}
                className="w-full rounded-xl px-4 py-3 text-xs bg-[#EFE8E2]/8 border border-[#EFE8E2]/15 text-warm-white placeholder-[#EFE8E2]/30 focus:outline-none focus:border-brass focus:bg-[#EFE8E2]/12 transition-colors font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brass text-charcoal hover:bg-[#D69151] hover:text-warm-white transition-colors py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] mt-4 cursor-pointer"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-charcoal/30 border-t-charcoal rounded-full animate-spin" />
                  Creating account…
                </span>
              ) : (
                <>
                  <span>Create Admin Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Form Footer */}
          <div className="pt-4 flex items-center justify-between text-xs border-t border-[#EFE8E2]/15">
            <span className="text-warm-white/60 font-light">Already have an admin account?</span>
            <Link
              to="/admin/login"
              className="text-brass hover:text-warm-white font-bold uppercase tracking-wider hover:underline flex items-center gap-1 transition-colors"
            >
              <span>Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

        {/* Security & System Info Footer */}
        <div className="mt-8 flex justify-center gap-6 text-[10px] text-warm-white/55 font-light max-w-xs mx-auto">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-brass shrink-0" />
            <span>Staff Access Protocol</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FlameKindling className="w-3.5 h-3.5 text-brass shrink-0" />
            <span>Ahmedabad Kiln Studio</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminRegister;
