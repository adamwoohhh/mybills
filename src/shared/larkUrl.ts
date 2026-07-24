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

    // 暂时注释 pathname 的判断
    // return isAllowedHost(parsedUrl.hostname) && parsedUrl.pathname.startsWith("/docx");
    return isAllowedHost(parsedUrl.hostname)
  } catch (_error) {
    return false;
  }
}
