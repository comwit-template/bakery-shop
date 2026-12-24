/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { boxName, formatMoney } from "@/lib/commerce";
import GiftBuilder from "@/services/app/page/gift";
import { cart } from "../mocks/app-api/cart";
import { sampleStore } from "../fixtures";

const meta = {
  id: "shop-gift",
  title: "쇼핑몰/선물 상자 담기",
  component: GiftBuilder,
  parameters: {
    nextjs: { navigation: { pathname: "/gift" } },
    apiMock: { data: sampleStore },
  },
  tags: ["!autodocs"],
} satisfies Meta<typeof GiftBuilder>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { name: "빈 상자" };
const [box] = sampleStore.products
  .flatMap((product) => product.skus)
  .filter((sku) => sku.slots > 0);
const pieces = sampleStore.products
  .filter((product) => product.boxImage && product.skus[0].available > 1)
  .slice(0, box?.slots);
const put = (name: string) => new RegExp(`^${name} 담기`);

export const Filled: Story = {
  name: "가장 작은 상자를 채워 담기",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: boxName(box) }),
    );
    for (const { name } of pieces)
      await userEvent.click(canvas.getByRole("button", { name: put(name) }));
    await expect(canvas.getByText("가득 찼어요")).toBeVisible();
    // 뺀 칸은 다시 비고, 다음에 고른 것이 그 자리에 들어간다.
    await userEvent.click(
      canvas.getByRole("button", { name: `1번 칸의 ${pieces[0].name} 빼기` }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: put(pieces[1].name) }),
    );
    await userEvent.type(
      canvas.getByRole("textbox", { name: "카드 문구" }),
      "고마워요",
    );
    const day = canvas
      .getAllByRole("button", { name: /요일/ })
      .find((button) => !(button as HTMLButtonElement).disabled)!;
    await userEvent.click(day);
    const chosen = [pieces[1], ...pieces.slice(1)];
    const price = chosen.reduce(
      (sum, piece) => sum + piece.skus[0].price,
      box.price,
    );
    await userEvent.click(
      canvas.getByRole("button", { name: `${formatMoney(price)} 담기` }),
    );
    await waitFor(() =>
      expect(cart.saveBox).toHaveBeenCalledWith(
        expect.objectContaining({
          skuId: box.id,
          pieces: chosen.map((piece) => piece.skus[0].id),
          message: "고마워요",
        }),
      ),
    );
  },
};
