import ThreeSixty from "react-360-view";

export default function Product360Viewer() {
  return (
    <div className="w-full flex justify-center">
      <ThreeSixty
        amount={36}
        imagePath="/products/hoodie-black/"
        fileName="{index}.webp"
      />
    </div>
  );
}