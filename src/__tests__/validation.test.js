import { describe, it, expect } from "vitest";
import { validateCheckout } from "../validation.js";

const validOrder = {
  name: "Aisyah",
  mahallah: "Aminah",
  pickupTime: "12:30",
};

describe("validateCheckout", () => {
  it("accepts a complete valid order", () => {
    expect(validateCheckout(validOrder)).toEqual({});
  });

  it("reports every missing field", () => {
    const errors = validateCheckout({
      name: "",
      mahallah: "",
      pickupTime: "",
    });

    expect(Object.keys(errors)).toEqual([
      "name",
      "mahallah",
      "pickupTime",
    ]);
  });

  it("rejects a name containing only spaces", () => {
    const errors = validateCheckout({
      ...validOrder,
      name: "   ",
    });

    expect(errors.name).toMatch(/at least 3/);
  });

  it("rejects a name shorter than three characters", () => {
    const errors = validateCheckout({
      ...validOrder,
      name: "Al",
    });

    expect(errors.name).toMatch(/at least 3/);
  });

  it("requires a mahallah", () => {
    const errors = validateCheckout({
      ...validOrder,
      mahallah: "",
    });

    expect(errors.mahallah).toMatch(/Choose your mahallah/);
  });

  it.each(["07:00", "22:00"])(
    "accepts the opening-hours boundary %s",
    (pickupTime) => {
      expect(
        validateCheckout({ ...validOrder, pickupTime })
      ).toEqual({});
    }
  );

  it.each(["06:59", "22:01", "23:15"])(
    "rejects pickup outside opening hours: %s",
    (pickupTime) => {
      const errors = validateCheckout({
        ...validOrder,
        pickupTime,
      });

      expect(errors.pickupTime).toMatch(/between/);
    }
  );

  it.each(["12:99", "9:30", "not-a-time"])(
    "rejects malformed pickup time: %s",
    (pickupTime) => {
      const errors = validateCheckout({
        ...validOrder,
        pickupTime,
      });

      expect(errors.pickupTime).toMatch(/between/);
    }
  );
});