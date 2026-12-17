import { cn } from "cn";
import LogoIcon from "./icons/logo";

export default function LogoSquare({ size }: { size?: "sm" | undefined }) {
  return (
    <div
      className={cn(
        "flex flex-none items-center justify-center border border-neutral-200 bg-white dark:border-neutral-700 dark:bg-black",
        {
          "size-10 rounded-xl": !size,
          "size-7.5 rounded-lg": size === "sm",
        },
      )}
    >
      <LogoIcon
        className={cn({
          "size-4": !size,
          "size-2.5": size === "sm",
        })}
      />
    </div>
  );
}
