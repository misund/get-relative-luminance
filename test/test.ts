/* global describe, it */
import assert from "assert";
import getRelativeLuminance from "../src/index.js";

function round(number: number, precision: number): number {
  const factor = 10 ** precision;
  return Math.round(number * factor) / factor;
}

describe("Get relative luminance", () => {
  describe("Test values", () => {
    it("white should have 1 relative luminance", () => {
      assert.equal(getRelativeLuminance("rgb(255,255,255)"), 1);
    });

    it("black should have 0 relative luminance", () => {
      assert.equal(getRelativeLuminance("rgb(0,0,0)"), 0);
    });

    it("rgb(136,136,136) should have 0.2462 relative luminance", () => {
      assert.equal(
        getRelativeLuminance("rgb(136,136,136)"),
        0.24620132670783546
      );
    });
  });

  describe("Color formats", () => {
    it("should handle space-separated RGB channels", () => {
      assert.strictEqual(getRelativeLuminance("rgb(0 255 0)"), 0.7152);
    });

    it("should preserve fractional RGB channels from percentages", () => {
      const expected = getRelativeLuminance("rgb(25.5, 51, 76.5)");
      assert.ok(Math.abs(expected - 0.031095234383135016) < 1e-12);
      assert.strictEqual(getRelativeLuminance("rgb(10%, 20%, 30%)"), expected);
      assert.strictEqual(getRelativeLuminance("rgb(10% 51 30%)"), expected);
    });

    it("should handle case-insensitive CSS keywords", () => {
      assert.strictEqual(getRelativeLuminance("RED"), 0.2126);
      assert.strictEqual(
        getRelativeLuminance(" HoTpInK "),
        getRelativeLuminance("hotpink")
      );
    });

    it("should preserve fractional channels when converting HSL", () => {
      const expected = getRelativeLuminance("rgb(0, 127.5, 0)");
      assert.ok(Math.abs(expected - 0.1530822236728927) < 1e-12);
      assert.strictEqual(getRelativeLuminance("hsl(120deg 100% 25%)"), expected);
      assert.strictEqual(getRelativeLuminance("hsl(120, 100%, 25%)"), expected);
    });

    it("should still handle HSV and CMYK", () => {
      assert.strictEqual(getRelativeLuminance("hsv(120, 100%, 100%)"), 0.7152);
      assert.strictEqual(getRelativeLuminance("cmyk(0%, 100%, 100%, 0%)"), 0.2126);
    });

    it("should handle named css colors", () => {
      assert.equal(
        getRelativeLuminance("hotpink"),
        getRelativeLuminance("rgb(255, 105, 180)")
      );
    });

    it("should handle hex colors", () => {
      assert.equal(
        getRelativeLuminance("#ff69b4"),
        getRelativeLuminance("rgb(255, 105, 180)")
      );
    });

    it("should handle hsl colors", () => {
      assert.equal(
        round(
          getRelativeLuminance("hsl(330, 100%, 71%)") -
            getRelativeLuminance("hotpink"),
          2
        ),
        0.0
      );
    });
  });

  describe("Transparency", () => {
    for (const [color, opaque] of [
      ["#ff000080", "red"],
      ["#f008", "red"],
      ["transparent", "black"],
      ["rgb(100% 0% 0% / 50%)", "red"],
      ["hsl(120deg 100% 25% / 0.5)", "rgb(0, 127.5, 0)"],
    ]) {
      it(`should reject ${color} unless transparency is ignored`, () => {
        assert.throws(() => getRelativeLuminance(color), {
          name: "TypeError",
          message: /transparency/,
        });
        assert.strictEqual(
          getRelativeLuminance(color, { ignoreTransparency: true }),
          getRelativeLuminance(opaque)
        );
      });
    }

    it("should accept fully opaque alpha channels", () => {
      assert.strictEqual(getRelativeLuminance("#ff0000ff"), 0.2126);
      assert.strictEqual(getRelativeLuminance("rgb(255 0 0 / 100%)"), 0.2126);
    });

    it("should fail on rgba with a < 1", () => {
      assert.throws(() => getRelativeLuminance("rgba(4,4,4,0.5)"), TypeError);
    });

    it("should handle rgba with a = 1", () => {
      assert.equal(
        getRelativeLuminance("rgba(255,105,180,1)"),
        getRelativeLuminance("rgb(255, 105, 180)")
      );
    });

    it("should fail on hsla colors with a < 1", () => {
      assert.throws(
        () => getRelativeLuminance("hsl(330, 100%, 71%, 0.5)"),
        TypeError
      );
    });

    it("should handle hsla with a = 1", () => {
      assert.equal(
        getRelativeLuminance("hsla(330, 100%, 71%, 1)"),
        getRelativeLuminance("hsl(330, 100%, 71%)")
      );
    });
  });
});
