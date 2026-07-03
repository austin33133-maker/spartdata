from pathlib import Path

p = Path(__file__).resolve().parents[1] / "deploy" / "generate-showcase-assets.py"
text = p.read_text(encoding="utf-8")
old = """        except (urllib.error.HTTPError, urllib.error.URLError, RuntimeError) as exc:
            print(f"  FAIL {item_id}: {exc}", file=sys.stderr)
            failed += 1"""
new = """        except (urllib.error.HTTPError, urllib.error.URLError, RuntimeError) as exc:
            print(f"  FAIL {item_id}: {exc}", file=sys.stderr)
            fb = entry.get("fallbackImageUrl")
            if fb:
                try:
                    raw_bytes = download_url(fb)
                    out_path.write_bytes(raw_bytes)
                    print(f"  ok  {out_path} (fallback {len(raw_bytes)} bytes)")
                    done += 1
                except Exception as fb_exc:
                    print(f"  FAIL fallback {item_id}: {fb_exc}", file=sys.stderr)
                    failed += 1
            else:
                failed += 1"""
if old not in text:
    raise SystemExit("generator pattern not found")
p.write_text(text.replace(old, new), encoding="utf-8")
print("generator patched")

sh = Path(__file__).resolve().parents[1] / "deploy" / "showcase-run.sh"
st = sh.read_text(encoding="utf-8")
if "bootstrap-showcase-fallbacks" not in st:
    st = st.rstrip() + '\n\necho "== showcase: bootstrap missing from fallback URLs =="\npython3 scripts/bootstrap-showcase-fallbacks.py || true\n'
    sh.write_text(st, encoding="utf-8")
    print("showcase-run patched")
