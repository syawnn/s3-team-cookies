import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import MenuItemCard from "../components/MenuItemCard.jsx";

const item = {
  id: "2410376-test-item",
  name: "Nasi Lemak Ayam",
  description: "Coconut rice with fried chicken",
  price: 7.5,
  category: "Rice",
  available: true,
  halalStatus: "unknown",
  allergens: [],
};

describe("MenuItemCard", () => {
  it("shows the name and price with two decimal places", () => {
    render(<MenuItemCard item={item} onAdd={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: item.name })
    ).toBeInTheDocument();

    expect(screen.getByText("RM 7.50")).toBeInTheDocument();
  });

  it("passes the item to onAdd when clicked", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();

    render(<MenuItemCard item={item} onAdd={onAdd} />);

    await user.click(
      screen.getByRole("button", { name: "Add to cart" })
    );

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith(item);
  });

  it("prevents adding a sold-out item", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();

    render(
      <MenuItemCard
        item={{ ...item, available: false }}
        onAdd={onAdd}
      />
    );

    const button = screen.getByRole("button", {
      name: "Sold out",
    });

    expect(button).toBeDisabled();

    await user.click(button);

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("calls the favourite handler without adding to cart", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onToggleFavourite = vi.fn();

    render(
      <MenuItemCard
        item={item}
        onAdd={onAdd}
        isFavourite={false}
        onToggleFavourite={onToggleFavourite}
      />
    );

    const favouriteButton = screen.getByRole("button", {
      name: `Favourite ${item.name}`,
    });

    expect(favouriteButton).toHaveAttribute(
      "aria-pressed",
      "false"
    );

    await user.click(favouriteButton);

    expect(onToggleFavourite).toHaveBeenCalledTimes(1);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("shows whether an item is already a favourite", () => {
    render(
      <MenuItemCard
        item={item}
        onAdd={vi.fn()}
        isFavourite={true}
        onToggleFavourite={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", {
        name: `Favourite ${item.name}`,
      })
    ).toHaveAttribute("aria-pressed", "true");
  });
});