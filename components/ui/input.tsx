import * as React from "react";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", type = "text", ...props }, ref) => {
    const classes = ["book-input", className].filter(Boolean).join(" ");
    return <input ref={ref} type={type} className={classes} {...props} />;
  }
);

Input.displayName = "Input";
