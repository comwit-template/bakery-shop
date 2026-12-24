/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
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
export const Filled: Story = {
  name: "4구를 채워 담기",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "4구 상자" }),
    );
    for (const name of ["플레인 휘낭시에", "꿀 마들렌", "바닐라 까눌레"])
      await userEvent.click(
        canvas.getByRole("button", { name: new RegExp(`^${name} 담기`) }),
      );
    // 뺀 칸은 다시 비고, 다음에 고른 과자가 그 자리에 들어간다.
    await userEvent.click(
      canvas.getByRole("button", { name: "1번 칸의 플레인 휘낭시에 빼기" }),
    );
    for (const name of ["소금버터 쿠키", "꿀 마들렌"])
      await userEvent.click(
        canvas.getByRole("button", { name: new RegExp(`^${name} 담기`) }),
      );
    await expect(canvas.getByText("가득 찼어요")).toBeVisible();
    await userEvent.type(
      canvas.getByRole("textbox", { name: "카드 문구" }),
      "고마워요",
    );
    const day = canvas
      .getAllByRole("button", { name: /요일/ })
      .find((button) => !(button as HTMLButtonElement).disabled)!;
    await userEvent.click(day);
    await userEvent.click(
      canvas.getByRole("button", { name: "14,700원 담기" }),
    );
    await waitFor(() =>
      expect(cart.saveBox).toHaveBeenCalledWith(
        expect.objectContaining({
          skuId: "gift-box-1",
          pieces: [
            "cookie-saltbutter-1",
            "madeleine-honey-1",
            "canele-vanilla-1",
            "madeleine-honey-1",
          ],
          message: "고마워요",
        }),
      ),
    );
  },
};
