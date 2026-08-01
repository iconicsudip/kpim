"use client";

import { ConfigProvider, theme } from "antd";

export function AntdConfigProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#6366f1", // matches indigo-500
          colorBgContainer: "transparent",
          colorBgElevated: "#1e1e2d",
        },
        components: {
          Table: {
            colorBgContainer: "transparent",
            headerBg: "rgba(255, 255, 255, 0.04)",
            borderColor: "rgba(255, 255, 255, 0.1)",
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
