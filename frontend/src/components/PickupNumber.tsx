interface PickupNumberProps {
  pickupNo: string;
}

export default function PickupNumber({ pickupNo }: PickupNumberProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-6">
      <p className="text-sm text-gray-500">您的取餐号</p>
      <div className="rounded-2xl bg-primary-500 px-8 py-5 shadow-lg shadow-primary-200">
        <span className="text-5xl font-extrabold tracking-widest text-white" aria-live="polite">
          {pickupNo.split('-')[1] || pickupNo}
        </span>
      </div>
      <p className="text-xs text-gray-400">取餐号：{pickupNo}</p>
    </div>
  );
}
