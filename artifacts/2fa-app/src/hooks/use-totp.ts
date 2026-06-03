import { useState, useEffect, useMemo } from "react";
import * as OTPAuth from "otpauth";

interface UseTOTPOptions {
  secret: string;
  issuer?: string | null;
  name: string;
  digits?: number;
  period?: number;
  algorithm?: string;
}

export function useTOTP({
  secret,
  issuer,
  name,
  digits = 6,
  period = 30,
  algorithm = "SHA1"
}: UseTOTPOptions) {
  const totp = useMemo(() => {
    try {
      return new OTPAuth.TOTP({
        issuer: issuer || undefined,
        label: name,
        algorithm,
        digits,
        period,
        secret: OTPAuth.Secret.fromBase32(secret.replace(/\s+/g, ""))
      });
    } catch (e) {
      console.error("Invalid secret", e);
      return null;
    }
  }, [secret, issuer, name, digits, period, algorithm]);

  const [code, setCode] = useState(() => totp ? totp.generate() : "000000");
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!totp) return;

    let animationFrameId: number;

    const update = () => {
      const now = Date.now();
      const elapsed = (now / 1000) % period;
      const remaining = period - elapsed;
      
      setProgress((remaining / period) * 100);
      setCode(totp.generate());
      
      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);
    
    return () => cancelAnimationFrame(animationFrameId);
  }, [totp, period]);

  return { code, progress };
}
