/** Registration anti-abuse — username/email rules + disposable domain blocklist. */



const DISPOSABLE_DOMAINS = new Set([

  "mailinator.com",

  "guerrillamail.com",

  "tempmail.com",

  "10minutemail.com",

  "yopmail.com",

  "throwaway.email",

  "sharklasers.com",

  "trashmail.com",

  "getnada.com",

  "maildrop.cc",

  "dispostable.com",

  "fakeinbox.com",

  "temp-mail.org",

  "tempmail.net",

  "mailnesia.com",

  "grr.la",

  "guerrillamailblock.com",

]);



const USERNAME_RE = /^[a-zA-Z0-9_-]{3,32}$/;



const BLOCKED_USERNAME_RES = [

  /^loadtest_/i,

  /^captest_/i,

  /^bot_/i,

  /^spam_/i,

  /^test\d{4,}$/i,

  /^user\d{5,}$/i,

  /^(admin|root|test|null|undefined)$/i,

];



export function validateUsername(username: string): string | null {

  const u = username.trim();

  if (!USERNAME_RE.test(u)) {

    return "用户名须为 3–32 位字母、数字、下划线或连字符";

  }

  for (const re of BLOCKED_USERNAME_RES) {

    if (re.test(u)) return "该用户名不可用";

  }

  return null;

}



export function validatePassword(password: string): string | null {

  if (password.length < 8) return "密码至少 8 位";

  if (password.length > 128) return "密码过长";

  return null;

}



export function validateEmail(email: string | undefined): string | null {

  if (!email?.trim()) return null;

  const e = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return "邮箱格式不正确";

  const domain = e.split("@")[1];

  if (domain === "spartdata.com" || domain === "spartdata.ai") {

    return "请使用真实邮箱注册，不能使用系统域名";

  }

  if (DISPOSABLE_DOMAINS.has(domain)) {

    return "暂不支持一次性邮箱，请使用常用邮箱注册";

  }

  return null;

}



/** Honeypot field — bots often fill hidden inputs. */

export function validateHoneypot(value: string | undefined): string | null {

  if (value?.trim()) return "请求无效";

  return null;

}



export function normalizeRegisterPayload(input: {
  username: string;
  password: string;
  email?: string;
}) {
  const username = input.username.trim().toLowerCase();
  const email = input.email?.trim().toLowerCase() || username;
  return { username, password: input.password, email };
}

/** Registration uses email as the canonical username (JP-style). */
export function resolveRegisterIdentity(rawEmail: string): { username: string; email: string } | { error: string } {
  const email = rawEmail.trim().toLowerCase();
  if (!email) return { error: "请填写邮箱" };
  const emailErr = validateEmail(email);
  if (emailErr) return { error: emailErr };
  return { username: email, email };
}

export function requireRegistrationEmail(email: string): string | null {
  if (!email.trim()) return "请填写邮箱";
  return validateEmail(email);
}

/** Login accepts email (primary) or legacy username. */
export function resolveLoginIdentifier(raw: string): string | null {
  const ident = raw.trim();
  if (!ident) return null;
  if (ident.includes("@")) {
    const emailErr = validateEmail(ident.toLowerCase());
    if (emailErr) return null;
    return ident.toLowerCase();
  }
  const userErr = validateUsername(ident);
  if (userErr) return null;
  return ident;
}


