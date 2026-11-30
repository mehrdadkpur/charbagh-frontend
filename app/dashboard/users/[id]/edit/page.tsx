
import EditTeacherForm from "./EditUser";

const EditTeacher = () => {

    return ( 
      <section className="flex mt-2 text-content-primary dark:text-content-primary text-nowrap bg-surface-subtle dark:bg-surface-page">
        <div className=" container flex justify-center items-center flex-col gap-y-2 ">
          <div className="w-full p-2 rounded-lg font-DanaDemiBold text-center">
              <p> ویرایش مشخصات کاربر </p>
          </div>
          <div className="w-full px-20 py-10 rounded-lg">
              <EditTeacherForm/> 
          </div>
        </div>
      </section>
     );
}
 
export default EditTeacher;