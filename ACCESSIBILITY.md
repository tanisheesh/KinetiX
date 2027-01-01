# Accessibility Statement — KinetiX

**KinetiX** is committed to providing an accessible experience for all users, including people navigating with keyboards, screen readers, zoom, or reduced-motion preferences.

---

## Conformance Target

We aim to conform to **WCAG 2.1 Level AA** across all core user workflows on [https://kinetix.tanisheesh.in](https://kinetix.tanisheesh.in).

---

## Supported Environments

| Category | Supported Targets |
|---|---|
| **Desktop Browsers** | Latest Chromium (Chrome / Edge), Firefox, and Safari (`1280px+`) |
| **Mobile Viewports** | Modern iOS Safari and Android Chrome (`375px+`, zero horizontal scroll) |
| **Input & Navigation** | Full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) with visible `focus-visible` indicators |
| **Assistive Technology** | Semantic HTML landmarks (`<main>`, `<nav>`, `<footer>`), labeled form controls, and ARIA live regions (`aria-live="polite"`) for dynamic status |

---

## Built-In Practices & Testing

- **Semantic structure & contrast:** Text and interactive controls target WCAG AA contrast ratios (≥ 4.5:1 normal text, ≥ 3:1 large text and UI components).
- **Predictable async states:** Loading, empty and error messages announce status cleanly without trapping keyboard focus or breaking layout stability.
- **Automated verification:** Playwright with `@axe-core/playwright` opens every page at `375px` and `1280px` and fails CI on critical or serious WCAG violations. These runs use Chromium; Firefox, Safari and screen readers are not tested automatically.

---

## Known Limitations

| Area | Limitation | Planned Mitigation / Workaround |
|---|---|---|
| 3D stage (`/playground`) | Screen readers cannot read the WebGL canvas, and dragging obstacles or the camera needs a pointer | Live telemetry, mission state and step are mirrored as text; scenarios, obstacles, faults and views have buttons |
| On-screen drive buttons | They work while held with a pointer, so Enter or Space does not drive the rover | `W` `A` `S` `D` and `Space` do the same from the keyboard |
| Oscilloscope and strip chart | Canvas drawings without a text version of every sample | Current values are shown as text; the recorded samples export as CSV or JSON |
| Motion | The simulation moves as soon as the page opens; the reduced-motion setting only stops interface transitions | `PAUSE` stops the rover at any time |
| API docs (`/api-docs`) | Third-party viewer (Scalar) that we do not control | `/api/openapi.json` has the same content |

---

## Reporting Accessibility Barriers

If you encounter an accessibility barrier on **KinetiX**, please let us know so we can fix it:

1. **GitHub Issue:** [Open a bug report](../../issues/new?template=bug_report.yml) mentioning the page URL, browser/assistive tech used, and barrier encountered.
2. **Email:** [hi@tanisheesh.in](mailto:hi@tanisheesh.in) with the subject `Accessibility: KinetiX`.

We aim to acknowledge accessibility reports within **5 business days** and prioritize fixes that block core navigation or content access.

---

<div align="center">

<h3>Tanish Poddar</h3>

<a href="https://tanisheesh.in"><img src="https://img.shields.io/badge/Website-tanisheesh.in-111111?style=flat-square&logo=googlechrome&logoColor=white" alt="Website"></a>
<a href="https://linkedin.com/in/tanisheesh"><img src="https://img.shields.io/badge/LinkedIn-tanisheesh-0A66C2?style=flat-square" alt="LinkedIn"></a>
<a href="https://github.com/tanisheesh"><img src="https://img.shields.io/badge/GitHub-tanisheesh-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub"></a>
<a href="mailto:hi@tanisheesh.in"><img src="https://img.shields.io/badge/Email-hi%40tanisheesh.in-EA4335?style=flat-square&logo=gmail&logoColor=white" alt="Email"></a>

</div>
