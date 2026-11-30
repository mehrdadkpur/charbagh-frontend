import RoutesHeader from "@/app/ui/components/RoutesHeader";
import VideoGallery from "../../ui/components/VideoGallery"
import Image from "next/image";

export const metadata = {
    title: 'آموزشگاه چهارباغ | گالری فیلم',
    description: 'این صفحه گالری فیلم آموزشگاه موسیقی چهارباغ است.',
  };

const VideoGalleryPage = () => {
    return ( 
        <div className="bg-[#F6F4EE] dark:bg-surface-page">
            <RoutesHeader pageTitle={'گالری'} boldText={'گالـــــری'} Highlight={' فیلم های برتر'}/>
            <VideoGallery/>
          <Image width={1920} height={134} src="/images/shapes/footer-1.png" alt="footer" />

        </div>
     );
}
 
export default VideoGalleryPage;