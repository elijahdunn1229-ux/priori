import { Link, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import type { ComponentProps } from "react";
import { Platform } from "react-native";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  href: Href;
};

export function ExternalLink({ href, ...props }: Props) {
  return (
    <Link
      {...props}
      target="_blank"
      href={href}
      onPress={(e) => {
        if (
          Platform.OS !== "web" &&
          typeof href === "string" &&
          /^https?:\/\//i.test(href)
        ) {
          e.preventDefault();
          void WebBrowser.openBrowserAsync(href);
        }
      }}
    />
  );
}
