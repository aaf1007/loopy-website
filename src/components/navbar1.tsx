"use client";

import { IconBrandGithub } from "@tabler/icons-react";
import { Menu } from "lucide-react";
import Link from "next/link";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

const menu = [
  { title: "Features", url: "#features" },
  { title: "Privacy", url: "#privacy" },
  { title: "FAQ", url: "#faq" },
];

const Wordmark = ({ className }: { className?: string }) => (
  <Link href="/" aria-label="Loopy home" className="flex items-center">
    <img src="/brand/wordmark.svg" alt="" className={cn("h-7 w-auto dark:hidden", className)} />
    <img src="/brand/wordmark-light.svg" alt="" className={cn("hidden h-7 w-auto dark:block", className)} />
  </Link>
);

const Navbar1 = ({ className }: { className?: string }) => {
  return (
    <section className={cn("py-5", className)}>
      <div className="container">
        <nav className="hidden items-center justify-between lg:flex">
          <div className="flex items-center gap-8">
            <Wordmark />
            <NavigationMenu>
              <NavigationMenuList>
                {menu.map((item) => (
                  <NavigationMenuItem key={item.title}>
                    <NavigationMenuLink
                      href={item.url}
                      className="inline-flex h-9 items-center rounded-full px-4 text-[15px] font-semibold text-navy-soft transition-colors hover:bg-card/60 hover:text-navy"
                    >
                      {item.title}
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="ghost" className="rounded-full font-semibold">
              <a href={site.github}>
                <IconBrandGithub className="size-4" />
                GitHub
              </a>
            </Button>
            <Button asChild className="rounded-full px-5 font-bold">
              <a href={site.download}>Download</a>
            </Button>
          </div>
        </nav>

        <div className="flex items-center justify-between lg:hidden">
          <Wordmark className="h-6" />
          <div className="flex items-center gap-1">
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="rounded-full bg-card/70" aria-label="Open menu">
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto bg-paper">
              <SheetHeader>
                <SheetTitle>
                  <Wordmark className="h-6" />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-6 p-4">
                {menu.map((item) => (
                  <a key={item.title} href={item.url} className="text-lg font-bold">
                    {item.title}
                  </a>
                ))}
                <div className="flex flex-col gap-3">
                  <Button asChild variant="outline" className="rounded-full">
                    <a href={site.github}>
                      <IconBrandGithub className="size-4" />
                      GitHub
                    </a>
                  </Button>
                  <Button asChild className="rounded-full font-bold">
                    <a href={site.download}>Download for macOS</a>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          </div>
        </div>
      </div>
    </section>
  );
};

export { Navbar1 };
