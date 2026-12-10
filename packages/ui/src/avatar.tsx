// avatar.tsx
import React from "react";
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";

export const avatarVariants = cva(
  "relative flex shrink-0 overflow-hidden rounded-(--space-avatar-rounded) bg-(--color-avatar-background) border-(length:--space-avatar-border-width) border-(--color-avatar-border)",
  {
    variants: {
      size: {
        sm: "h-(--space-avatar-size-sm) w-(--space-avatar-size-sm)",
        md: "h-(--space-avatar-size-md) w-(--space-avatar-size-md)",
        lg: "h-(--space-avatar-size-lg) w-(--space-avatar-size-lg)",
        xl: "h-(--space-avatar-size-xl) w-(--space-avatar-size-xl)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface AvatarProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof avatarVariants> {
  /** Semantic role for the avatar context */
  semanticRole?: "profile" | "user" | "decorative";
  /** Name of the person for accessibility context */
  name?: string;
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  ({ className, size, semanticRole = "profile", name, ...props }, ref) => {
    const getAriaLabel = () => {
      if (semanticRole === "decorative") return undefined;
      if (name) {
        return semanticRole === "profile"
          ? `${name}'s profile picture`
          : `${name}'s avatar`;
      }
      return semanticRole === "profile" ? "Profile picture" : "User avatar";
    };

    return (
      <AvatarPrimitive.Root
        ref={ref}
        className={cn(avatarVariants({ size }), className)}
        role={semanticRole === "decorative" ? "presentation" : "img"}
        aria-label={getAriaLabel()}
        {...props}
      />
    );
  }
);
Avatar.displayName = "Avatar";

export interface AvatarImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  /** Name of the person for accessible alt text generation */
  name?: string;
  /** Custom alt text - if not provided, will be generated from name */
  alt?: string;
}

export const AvatarImage = React.forwardRef<HTMLImageElement, AvatarImageProps>(
  ({ className, name, alt, ...props }, ref) => {
    // Generate accessible alt text if not provided
    const getAltText = () => {
      if (alt !== undefined) return alt; // Explicit alt (including empty string for decorative)
      if (name) return `Profile picture of ${name}`;
      return "Profile picture"; // Fallback
    };

    return (
      <AvatarPrimitive.Image
        ref={ref}
        className={cn("aspect-square h-full w-full object-cover", className)}
        alt={getAltText()}
        loading="lazy" // Performance improvement
        {...props}
      />
    );
  }
);
AvatarImage.displayName = "AvatarImage";

export interface AvatarFallbackProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Name of the person for accessible initials generation */
  name?: string;
  /** Custom initials - if not provided, will be generated from name */
  initials?: string;
  /** Must match the size passed to the parent Avatar */
  size?: "sm" | "md" | "lg" | "xl";
}

const fallbackFontSizeMap = {
  sm: "text-(length:--font-size-avatar-fallback-font-size-sm) leading-(--line-height-avatar-fallback-line-height)",
  md: "text-(length:--font-size-avatar-fallback-font-size-md) leading-(--line-height-avatar-fallback-line-height)",
  lg: "text-(length:--font-size-avatar-fallback-font-size-lg) leading-(--line-height-avatar-fallback-line-height)",
  xl: "text-(length:--font-size-avatar-fallback-font-size-xl) leading-(--line-height-avatar-fallback-line-height)",
};

export const AvatarFallback = React.forwardRef<
  HTMLSpanElement,
  AvatarFallbackProps
>(({ className, name, initials, children, size = "md", ...props }, ref) => {
  // Generate initials from name if not provided
  const getInitials = () => {
    if (initials) return initials;
    if (name) {
      return name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase()
        .slice(0, 2); // Max 2 characters
    }
    return null;
  };

  const displayContent = children || getInitials();

  return (
    <AvatarPrimitive.Fallback
      ref={ref}
      className={cn(
        "flex h-full w-full items-center justify-center rounded-(--space-avatar-rounded) bg-(--color-avatar-fallback-background) text-(--color-avatar-fallback-text) font-(--font-weight-avatar-fallback-font-weight)",
        fallbackFontSizeMap[size],
        className
      )}
      aria-hidden="true" // Fallback is decorative since parent Avatar has aria-label
      {...props}
    >
      {displayContent}
    </AvatarPrimitive.Fallback>
  );
});
AvatarFallback.displayName = "AvatarFallback";
