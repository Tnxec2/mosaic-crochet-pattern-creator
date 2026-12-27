import { CanvasHTMLAttributes, MouseEvent, useEffect, useRef } from "react";

type CanvasProps = Omit<CanvasHTMLAttributes<HTMLCanvasElement>, "onClick"> & {
  draw: (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) => void;
  onClick?: (event: MouseEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement) => void;
};

const Canvas = ({ draw, onClick, ...props }: CanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) draw(canvas, context);
  }, [draw]);

  return (
    <canvas
      {...props}
      ref={canvasRef}
      onClick={onClick ? (event) => onClick(event, event.currentTarget) : undefined}
    />
  );
};

export default Canvas;
