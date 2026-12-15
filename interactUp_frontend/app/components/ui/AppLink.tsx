import { forwardRef, type AnchorHTMLAttributes } from "react";
import { Link } from "react-router";

type AppLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
};

export const AppLink = forwardRef<HTMLAnchorElement, AppLinkProps>(
  function AppLink({ href, ...props }, ref) {
    if (href.startsWith("/") && !href.startsWith("//")) {
      return <Link {...props} ref={ref} to={href} />;
    }

    return <a {...props} ref={ref} href={href} />;
  },
);
