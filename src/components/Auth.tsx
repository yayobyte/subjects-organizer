import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { LogIn, UserPlus, GraduationCap, Loader2 } from 'lucide-react';

export const Auth = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
            } else {
                const { error, data } = await supabase.auth.signUp({
                    email,
                    password,
                });
                if (error) throw error;

                // If email confirmation is enabled, Supabase returns a user but session is null
                if (data.user && !data.session) {
                    setSuccessMessage('Registration successful! Please check your email inbox to verify your account.');
                    setIsLogin(true); // Switch to login view for after they verify
                } else {
                    // If auto-login is enabled (no email confirmation required)
                    setSuccessMessage('Registration successful!');
                }
            }
        } catch (error) {
            setError(error instanceof Error ? error.message : 'An error occurred during authentication');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-page text-fg font-sans">
            <div className="slab h-12 flex items-center px-4 gap-2 border-b border-carbon-lo">
                <div className="flex items-center justify-center w-8 h-8 rounded-xs bg-amber text-carbon border border-carbon-lo shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]">
                    <GraduationCap className="w-5 h-5" />
                </div>
                <span className="text-[13px] font-bold tracking-[0.5px] uppercase text-nav-gold">AcademicPath</span>
            </div>
            <div className="h-2 bg-bar border-b border-edge" />

            <main className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className="plate chamfer bg-lavender dark:bg-carbon-hi px-5 py-4 mb-4">
                        <p className="label-ui text-chrome-indigo dark:text-sky">Curriculum tracker</p>
                        <h1 className="display-outline text-3xl mt-1 leading-none">Plan your degree</h1>
                        <p className="mt-2 text-sm font-bold text-carbon dark:text-sky">
                            Courses, prerequisites and grades, all in one place.
                        </p>
                    </div>

                    <div className="plate rounded-md overflow-hidden">
                        <div className="label-bar flex items-center gap-1.5">
                            {isLogin ? <LogIn size={13} /> : <UserPlus size={13} />}
                            <h2 className="label-ui">{isLogin ? 'Log in' : 'Sign up'}</h2>
                        </div>

                        <div className="p-4">
                            {error && (
                                <div role="alert" className="mb-3 px-3 py-2 rounded-xs border border-alert bg-well text-xs font-bold text-alert">
                                    {error}
                                </div>
                            )}

                            {successMessage && (
                                <div role="status" className="mb-3 px-3 py-2 rounded-xs border border-st-done bg-well text-xs font-bold text-st-done">
                                    {successMessage}
                                </div>
                            )}

                            <form onSubmit={handleAuth} className="space-y-3">
                                <div>
                                    <label htmlFor="auth-email" className="block text-xs font-bold text-fg mb-1">
                                        E-mail
                                    </label>
                                    <input
                                        id="auth-email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="inset w-full rounded-xs px-2 py-1.5 text-sm text-fg placeholder:text-fg-muted"
                                        placeholder="you@example.com"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="auth-password" className="block text-xs font-bold text-fg mb-1">
                                        Password
                                    </label>
                                    <input
                                        id="auth-password"
                                        type="password"
                                        required
                                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        minLength={6}
                                        className="inset w-full rounded-xs px-2 py-1.5 text-sm text-fg placeholder:text-fg-muted"
                                        placeholder="••••••••"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="btn btn-signal w-full py-2.5 mt-2"
                                >
                                    {isLoading ? (
                                        <Loader2 size={14} className="animate-spin" />
                                    ) : isLogin ? (
                                        <LogIn size={14} />
                                    ) : (
                                        <UserPlus size={14} />
                                    )}
                                    {isLogin ? 'Sign In' : 'Sign Up'}
                                </button>
                            </form>

                            <div className="dotted-rule mt-4 pt-3 text-center text-xs text-fg-soft">
                                {isLogin ? "Don't have an account? " : "Already have an account? "}
                                <button
                                    onClick={() => {
                                        setIsLogin(!isLogin);
                                        setSuccessMessage(null);
                                        setError(null);
                                    }}
                                    className="font-bold text-fg underline underline-offset-2 hover:text-nav-gold"
                                >
                                    {isLogin ? 'Sign up' : 'Log in'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};
