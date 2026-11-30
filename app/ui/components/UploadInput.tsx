import Image from "next/image";
import Loading from "../../loading";

interface UploadProps {
  uploading: boolean;
  handleImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  uploadedImage: string;
}

const UploadInput = ({ uploading, handleImageUpload, uploadedImage }: UploadProps) => {
  return (
    <div className="flex w-full flex-col items-start justify-center gap-3 font-Dana sm:flex-row sm:items-center">
      <label className="text-sm font-medium text-content-secondary">آپلود عکس:</label>
      <input
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        disabled={uploading}
        className="block w-full text-sm text-content-secondary file:me-3 file:rounded-xl file:border file:border-border-default file:bg-surface-subtle file:px-4 file:py-2 file:text-sm file:font-semibold file:text-content-primary hover:file:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
      />
      {uploading && <Loading />}
      <div className="size-24 shrink-0 overflow-hidden rounded-full border border-border-default bg-surface-subtle">
        <Image
          src={uploadedImage || "/images/avatar.png"}
          alt="پیش‌نمایش تصویر بارگذاری‌شده"
          width={96}
          height={96}
          className="size-full object-cover"
        />
      </div>
    </div>
  );
};

export default UploadInput;
