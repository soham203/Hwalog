// Layout and form pieces for the pages around logging in.

import LogoMark from "./LogoMark";

export const AuthPage = ({ title, subtitle, children }) => (
  <main className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-8">
    <div className="w-full max-w-md animate-slide-up">
      <div className="text-center mb-8">
        <LogoMark className="size-16 mx-auto mb-4" />
        <h1 className="font-heading text-4xl font-semibold mb-2">{title}</h1>
        <p className="text-text-secondary">{subtitle}</p>
      </div>
      <div className="bg-bg-card border border-border rounded-2xl p-8 shadow-2xl">{children}</div>
    </div>
  </main>
);

export const AuthField = ({ id, label, ...input }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-text-secondary mb-2">{label}</label>
    <input
      id={id}
      required
      className="w-full px-4 py-3 rounded-xl bg-bg-input border border-border placeholder-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
      {...input}
    />
  </div>
);

export const AuthButton = ({ children, disabled }) => (
  <button
    type="submit"
    disabled={disabled}
    className="w-full py-3 rounded-xl bg-accent hover:bg-accent-hover text-on-accent font-semibold text-lg disabled:opacity-50"
  >
    {children}
  </button>
);

export const AuthError = ({ children }) =>
  children && (
    <p role="alert" className="p-3 rounded-lg bg-error/10 border border-error/30 text-error text-sm">{children}</p>
  );
