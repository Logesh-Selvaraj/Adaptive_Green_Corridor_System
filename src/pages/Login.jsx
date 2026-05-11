import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Zap, Lock, User, AlertCircle, CheckCircle2, ArrowRight, ShieldCheck, Globe, Cpu } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [mounted, setMounted] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    setError('')
    setSuccess(false)

    if (!email || !password) {
      setError('Enter credentials')
      return
    }

    setLoading(true)

    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)
        // Create user profile in Firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email: userCredential.user.email,
          createdAt: new Date().toISOString(),
          role: 'user'
        })
        setSuccess(true)
        setLoading(false)
        setTimeout(() => {
          navigate('/dashboard')
        }, 800)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
        setSuccess(true)
        setLoading(false)
        setTimeout(() => {
          navigate('/dashboard')
        }, 800)
      }
    } catch (err) {
      setError(err.message || 'Authentication failed')
      setLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen w-full bg-[#03060b] flex items-center justify-center relative overflow-hidden font-sans selection:bg-neon-blue/30 selection:text-neon-blue">

      {/* --- BACKGROUND LAYER --- */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Deep Perspective Grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to bottom, transparent 0%, #03060b 100%),
              linear-gradient(rgba(0, 207, 255, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 207, 255, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '100% 100%, 60px 60px, 60px 60px',
            transform: 'perspective(1000px) rotateX(60deg) translateY(-100px)',
            transformOrigin: 'top center'
          }}
        />

        {/* Animated Scanning Line */}
        <motion.div
          animate={{ top: ['0%', '100%'] }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-neon-blue/40 to-transparent z-0"
        />

        {/* Floating Cyber Orbs */}
        <motion.div
          animate={{
            x: [0, 150, -50, 0],
            y: [0, -80, 120, 0],
            scale: [1, 1.2, 0.9, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 -left-20 w-96 h-96 rounded-full bg-neon-blue/10 blur-[100px]"
        />
        <motion.div
          animate={{
            x: [0, -120, 80, 0],
            y: [0, 100, -60, 0],
            scale: [1, 0.8, 1.1, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 -right-20 w-[450px] h-[450px] rounded-full bg-neon-purple/5 blur-[120px]"
        />

        {/* Rotating Orbital Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full flex items-center justify-center opacity-30">
          {[1, 2, 3].map((ring) => (
            <motion.div
              key={ring}
              className="absolute border border-neon-blue/10 rounded-full"
              style={{ width: ring * 400, height: ring * 400 }}
              animate={{ rotate: ring % 2 === 0 ? 360 : -360 }}
              transition={{ duration: ring * 30, repeat: Infinity, ease: "linear" }}
            >
              <div
                className={`absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full ${ring === 1 ? 'bg-neon-blue shadow-[0_0_15px_#00cfff]' : ring === 2 ? 'bg-neon-green shadow-[0_0_15px_#00ff88]' : 'bg-neon-purple shadow-[0_0_15px_#bf5af2]'}`}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* --- LOGIN CARD --- */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, cubicBezier: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[480px] px-6"
      >
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-blue/30 via-neon-purple/30 to-neon-green/30 rounded-[40px] blur-xl opacity-50 transition duration-1000 group-hover:duration-200"></div>

          <div className="relative glass border border-white/10 rounded-[38px] overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)]">
            <div className="h-1 w-full bg-gradient-to-r from-neon-blue via-neon-green to-neon-purple opacity-80" />

            <div className="p-8 sm:p-12">
              <div className="flex flex-col items-center mb-10 text-center">
                <motion.div
                  whileHover={{ scale: 1.05, rotate: 10 }}
                  className="relative w-20 h-20 mb-6 flex items-center justify-center"
                >
                  <div className="absolute inset-0 bg-neon-blue/20 rounded-2xl blur-lg animate-pulse" />
                  <div className="relative w-full h-full bg-dark-800/80 border border-neon-blue/30 rounded-2xl flex items-center justify-center overflow-hidden">
                    <Zap size={42} className="text-neon-blue drop-shadow-[0_0_12px_rgba(0,207,255,0.8)]" />
                  </div>
                </motion.div>

                <h1 className="text-4xl font-black tracking-tighter text-white mb-2">
                  {isSignUp ? 'Initialize' : 'Welcome Back'}
                  <span className="text-neon-blue">{isSignUp ? ' Protocol' : '!'}</span>
                </h1>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500 tracking-[0.2em] uppercase">
                  <ShieldCheck size={12} className={isSignUp ? 'text-neon-purple' : 'text-neon-green'} />
                  {isSignUp ? 'New Agent Registration' : 'Access / Sign In Terminal'}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="group relative">
                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-neon-blue transition-colors">
                      <User size={18} />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder={isSignUp ? "agent@agcs.com" : "admin@agcs.com"}
                      className="w-full bg-dark-700/30 border border-white/10 rounded-2xl py-4.5 pl-14 pr-5 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-neon-blue/20 focus:ring-2 focus:ring-neon-blue/5 transition-all"
                    />
                  </div>

                  <div className="group relative">
                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-neon-blue transition-colors">
                      <Lock size={18} />
                    </div>
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={isSignUp ? "secure_password" : "admin123"}
                      className="w-full bg-dark-700/30 border border-white/10 rounded-2xl py-4.5 pl-14 pr-14 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-neon-blue/20 focus:ring-2 focus:ring-neon-blue/5 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute inset-y-0 right-5 flex items-center text-slate-600 hover:text-neon-blue transition-colors"
                    >
                      {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col gap-3 p-4 rounded-2xl bg-neon-red/5 border border-neon-red/20 shadow-[0_0_15px_rgba(255,45,85,0.1)]"
                    >
                      <div className="flex items-start gap-3">
                        <AlertCircle size={18} className="text-neon-red shrink-0 mt-0.5" />
                        <p className="text-xs text-neon-red font-bold uppercase tracking-wider leading-relaxed">{error}</p>
                      </div>
                    </motion.div>
                  )}
                  {success && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex items-start gap-3 p-4 rounded-2xl bg-neon-green/5 border border-neon-green/20"
                    >
                      <CheckCircle2 size={18} className="text-neon-green shrink-0 mt-0.5" />
                      <p className="text-xs text-neon-green font-bold uppercase tracking-wider">Auth protocol established. Redirecting...</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4.5 rounded-2xl font-black text-sm tracking-[0.2em] uppercase relative overflow-hidden group flex items-center justify-center gap-3 transition-all duration-500 bg-gradient-to-r from-neon-blue to-neon-purple text-[#03060b] shadow-[0_0_30px_-5px_rgba(0,207,255,0.5)] disabled:opacity-50"
                >
                  <span className="relative z-10">
                    {loading ? 'INITIALIZING...' : (isSignUp ? 'REGISTER' : 'SIGN IN')}
                  </span>
                  {!loading && <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1.5 transition-transform" />}
                  {loading && (
                    <motion.div
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    />
                  )}
                </motion.button>
              </form>

              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp)
                    setError('')
                  }}
                  className="text-xs font-mono tracking-widest text-slate-400 hover:text-neon-blue transition-colors uppercase"
                >
                  {isSignUp ? 'ALREADY HAVE AN ACCOUNT? SIGN IN' : 'NO ACCOUNT? REGISTER HERE'}
                </button>
              </div>

              <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-[10px] text-slate-600 font-mono mb-1">LATENCY</div>
                  <div className="text-[10px] text-neon-green font-mono">14 MS</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-slate-600 font-mono mb-1">NODES</div>
                  <div className="text-[10px] text-neon-blue font-mono">1,024+</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-slate-600 font-mono mb-1">UPTIME</div>
                  <div className="text-[10px] text-neon-purple font-mono">99.9%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-4 opacity-40">
          <div className="flex items-center gap-6">
            <Globe size={14} className="text-slate-400" />
            <Cpu size={14} className="text-slate-400" />
            <ShieldCheck size={14} className="text-slate-400" />
          </div>
          <p className="text-[9px] font-mono text-slate-500 text-center uppercase tracking-widest leading-relaxed">
            Coimbatore Smart City Core v2.4.0-STABLE<br />
            Neural-Link Encryption: AES-4096-Q
          </p>
        </div>
      </motion.div>
    </div>
  )
}
