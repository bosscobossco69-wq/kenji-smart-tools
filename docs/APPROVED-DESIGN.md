# KenJi Smart Tools — owner-approved design, 2026-12-06

Do not redesign approved areas without owner approval.

- One canonical workspace: /workspace/. Top buttons Free Mode and AI Mode switch content in the same shell, without duplicate navigation or page jumps.
- Free Mode: compact grid of all 12 existing tools; select one tool to display its functional interface. No long stack of promotional cards. How to use opens optional instructions/demo.
- AI Mode: existing AI chat, Welcome to AI Mode, preserve multilingual AI functionality.
- Shared logo: existing approved KenJi SMART TOOLS artwork. Do not redraw.
- Fixed palette: #0D2027 main background, #17343D panels, #E5C58A gold accents and primary buttons, #F4F7F8 primary text, #B8CDD1 secondary text, #36525B borders. Primary gold buttons use dark text. No large white interface panels; preserve QR contrast, printable invoices and payment brand marks.
- Consistent typography, button sizes, spacing and rounded corners. English interface.
- Shared bottom navigation: Home, Workspace, Membership, Account. Avoid nested scrolling, duplicated headers and horizontal overflow. Preserve accessibility and zoom.
- One Firebase account, verified email, existing Google sign-in and Turnstile registration. Public descriptions/demos; actual tools require verified account.
- Preserve existing Stripe checkout, webhook, credit accounting and approved membership layout. Do not change billing rules or advertise unverified offers.
- Existing tool URLs remain compatible. Do not remove working tools.
- Before release: verify actual mobile and desktop rendering, mode switching, tool access, registration, and billing regression tests. Automated tests alone are not visual acceptance.
