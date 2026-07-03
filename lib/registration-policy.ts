/** Registration availability and strict-mode policy. */

export function isRegistrationOpen(): boolean {
  return process.env.REGISTRATION_DISABLED !== "1";
}

/** When set, production registration requires Turnstile to be configured. */
export function registrationBlockReason(): string | null {
  if (!isRegistrationOpen()) {
    return "注册功能暂时关闭，请稍后再试";
  }
  // Turnstile is opt-in: only block when REGISTRATION_STRICT=1 explicitly.
  const strict =
    process.env.NODE_ENV === "production" &&
    process.env.REGISTRATION_STRICT === "1";
  if (strict && !process.env.TURNSTILE_SECRET_KEY?.trim()) {
    return "注册功能维护中，请稍后再试";
  }
  return null;
}

export function registerLimits() {
  return {
    perIpHour: Number(process.env.REGISTER_LIMIT_IP_HOUR || "5"),
    perSubnetHour: Number(process.env.REGISTER_LIMIT_SUBNET_HOUR || "15"),
    windowMs: 60 * 60 * 1000,
  };
}

export function loginLimits() {
  return {
    perIp: Number(process.env.LOGIN_LIMIT_IP || "20"),
    windowMs: 15 * 60 * 1000,
  };
}

export function v1ApiLimits() {
  return {
    perKeyMinute: Number(process.env.V1_LIMIT_KEY_MINUTE || "120"),
    perIpMinute: Number(process.env.V1_LIMIT_IP_MINUTE || "60"),
    windowMs: 60 * 1000,
  };
}

/** /24 subnet key for distributed bot mitigation. */
export function ipSubnet(ip: string): string {
  const parts = ip.split(".");
  if (parts.length === 4) return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
  return ip;
}
