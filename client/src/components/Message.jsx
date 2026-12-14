// Centred message for empty, error and no-result states.

const Message = ({ title, body, children }) => (
  <div className="py-16 text-center max-w-sm mx-auto">
    <h2 className="font-heading text-xl font-semibold break-words">{title}</h2>
    <p className="mt-2 mb-6 text-text-secondary">{body}</p>
    {children}
  </div>
);

export default Message;
