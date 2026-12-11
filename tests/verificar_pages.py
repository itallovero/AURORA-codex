"""Verifica no Chromium a versão pública do site após o deploy."""

import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def verify(browser, site_url, name, width, height, mobile=False):
    context = browser.new_context(
        viewport={"width": width, "height": height},
        is_mobile=mobile,
        has_touch=mobile,
        reduced_motion="no-preference",
    )
    page = context.new_page()
    errors = []
    assets = {}
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: assets.update({response.url: response.status}))

    response = page.goto(site_url, wait_until="networkidle", timeout=45_000)
    assert response.status == 200, f"{page.url} retornou HTTP {response.status}"
    expect(page.locator("h1")).to_have_text("O futuro estáem órbita.")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    page.screenshot(path=Path("capturas") / f"{name}.png")

    hero = page.locator(".hero-scene img")
    original_transform = hero.evaluate("(image) => getComputedStyle(image).transform")
    if mobile:
        page.evaluate("scrollTo({top: 280, behavior: 'instant'})")
    else:
        page.mouse.wheel(0, 280)
    page.wait_for_function(
        "(original) => getComputedStyle(document.querySelector('.hero-scene img')).transform !== original",
        arg=original_transform,
    )

    for image in page.locator("main img").all():
        image.scroll_into_view_if_needed()
        expect(image).to_have_js_property("complete", True)
        assert image.evaluate("(image) => image.naturalWidth > 0"), image.get_attribute("src")

    globe = page.locator("#globe")
    globe.scroll_into_view_if_needed()
    initial_frame = globe.evaluate("(canvas) => canvas.toDataURL()")
    page.wait_for_function(
        "(initial) => document.querySelector('#globe').toDataURL() !== initial",
        arg=initial_frame,
    )

    if mobile:
        page.get_by_role("button", name="Menu").tap()
        page.locator("#menu").get_by_role("link", name="Contato").tap()
    else:
        page.locator(".header-contact").click()
    expect(page).to_have_url(site_url + "#contato")

    contact = page.get_by_role("link", name="Entrar em contato")
    expect(contact).to_be_in_viewport()
    contact.evaluate("""(link) => link.addEventListener('click', (event) => {
        if (event.isTrusted && !event.defaultPrevented) link.dataset.testClicked = link.href;
        event.preventDefault();
    }, { once: true })""")
    if mobile:
        contact.tap()
    else:
        contact.click()
    expect(contact).to_have_attribute(
        "data-test-clicked", "mailto:contato@aurora.example?subject=Contato%20com%20a%20Aurora"
    )

    for filename in ("aurora-terra.webp", "orbit.webp", "rover.webp", "core.webp", "horizonte.webp"):
        url = f"{site_url}assets/{filename}"
        assert assets.get(url) == 200, f"{url}: HTTP {assets.get(url)}"
    assert not errors, errors
    print(f"{name} ({width} × {height}) — HTTP 200, cinco imagens, paralaxe, globo e contato verificados.")
    context.close()


if __name__ == "__main__":
    site_url = os.environ["AURORA_PUBLIC_URL"].rstrip("/") + "/"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        verify(browser, site_url, "desktop", 1440, 900)
        verify(browser, site_url, "celular", 390, 844, mobile=True)
        browser.close()
