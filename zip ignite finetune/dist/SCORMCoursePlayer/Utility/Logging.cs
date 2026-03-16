using System;
[assembly: log4net.Config.XmlConfigurator()]
namespace CoursePlayer.Utility
{
    public class Logging : Exception
    {
        static Logging()
        {

        }

        public Logging(string message)
            : base(message)
        {

        }
        
        public static log4net.ILog log
        {
            get { return log4net.LogManager.GetLogger("CoursePlayer"); }

        }
    }
}