const FEISHU_DOC_HOSTNAMES = ["feishu.cn", "larkoffice.com"] as const;

function isAllowedHost(hostname: string): boolean {
  return FEISHU_DOC_HOSTNAMES.some((allowedHostname) => {
    return hostname === allowedHostname || hostname.endsWith(`.${allowedHostname}`);
  });
}

export function isFeishuDocxUrl(url: string | undefined): boolean {
  if (!url) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);

    return isAllowedHost(parsedUrl.hostname) && parsedUrl.pathname.startsWith("/docx");
  } catch (_error) {
    return false;
  }
}
