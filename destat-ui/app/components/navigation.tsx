import { Link } from "react-router";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "~/components/ui/navigation-menu";
import WalletButton from "./wallet-button";

interface MenuGroup {
  name: string;
  description: string;
  items: { to: string; title: string; description: string }[];
}

const menus: MenuGroup[] = [
  {
    name: "Survey",
    description:
      "Easily collect reliable and trustworthy survey results from your participants",
    items: [
      {
        to: "/survey/all",
        title: "All Surveys",
        description: "Explore all existing ones and join the survey to get the reward",
      },
      {
        to: "/survey/create",
        title: "Create Survey",
        description: "Create a new survey",
      },
    ],
  },
  {
    name: "Archive",
    description: "Access finished or past surveys for reference",
    items: [
      {
        to: "/archive/finish",
        title: "Finished Surveys",
        description: "Browse the surveys that reached their target",
      },
    ],
  },
  {
    name: "Profile",
    description: "Manage your surveys and track your responses",
    items: [
      {
        to: "/profile/survey",
        title: "My Surveys",
        description: "Browse the surveys you have published",
      },
      {
        to: "/profile/response",
        title: "My Responses",
        description: "Browse the surveys you have answered",
      },
    ],
  },
];

export default function Navigation() {
  return (
    <nav className="fixed top-0 right-0 left-0 z-50 bg-background/80 backdrop-blur">
      <div className="flex items-center justify-between py-5 px-5">
        <Link to="/" className="text-lg font-bold">
          DESTAT
        </Link>
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink
                asChild
                className={navigationMenuTriggerStyle()}
              >
                <Link to="/">Dashboard</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            {menus.map((menu) => (
              <NavigationMenuItem key={menu.name}>
                <NavigationMenuTrigger>{menu.name}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid gap-2 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
                    <li className="row-span-2 h-[150px]">
                      <div className="from-muted/50 to-muted flex h-full w-full flex-col justify-center rounded-md bg-linear-to-b p-4">
                        <div className="text-lg font-medium">{menu.name}</div>
                        <p className="text-muted-foreground text-sm leading-tight">
                          {menu.description}
                        </p>
                      </div>
                    </li>
                    {menu.items.map((item) => (
                      <li key={item.to}>
                        <NavigationMenuLink asChild>
                          <Link to={item.to}>
                            <div className="text-sm leading-none font-medium">
                              {item.title}
                            </div>
                            <p className="text-muted-foreground line-clamp-2 text-sm leading-snug">
                              {item.description}
                            </p>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
        <WalletButton />
      </div>
    </nav>
  );
}
