"use client";
// MUI + next/link wrappers that are safe to use from Server Components
// (a Server Component can't pass the NextLink function as a `component` prop).
import NextLink from "next/link";
import Button, { type ButtonProps } from "@mui/material/Button";
import MuiLink, { type LinkProps } from "@mui/material/Link";

export function LinkButton(props: Omit<ButtonProps, "href"> & { href: string }) {
  return <Button component={NextLink} {...props} />;
}

export function NavLink(props: Omit<LinkProps, "href"> & { href: string }) {
  return <MuiLink component={NextLink} {...props} />;
}
