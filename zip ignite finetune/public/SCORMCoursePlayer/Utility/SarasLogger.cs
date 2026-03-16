using System;
using System.Web;
using log4net;

namespace CoursePlayer.Utility
{
    public class SarasLog4NetLogger : ISarasLog4NetLogger
    {

        #region "Declaration"

        ILog log;
        bool intialized;

        #endregion

        #region "Constructors"

        public SarasLog4NetLogger()
        {
            InitializeLogger(string.Empty);
        }

        public SarasLog4NetLogger(Type type)
        {
            InitializeLogger(type);
        }

        #endregion

        #region "Initializer"

        public void InitializeLogger(string name)
        {
            try
            {
                log = LogManager.GetLogger(name);
                intialized = true;
            }
            catch (HttpException httpEx)
            {
                log.Error(httpEx.Message, httpEx);
            }
            finally
            {
                name = null;
            }
        }

        public void InitializeLogger(Type type)
        {
            try
            {
                log = LogManager.GetLogger(type);
                intialized = true;
            }
            catch (HttpException httpEx)
            {
                log.Error(httpEx.Message, httpEx);
            }
            finally
            {
                type = null;
            }
        }

        #endregion

        #region "Interface methods' implementation"

        public void LogDebug(string message)
        {
            if ((intialized) && (log.IsDebugEnabled))
                    log.Debug(GetFormatMessage(2, message));
        }

        public void LogDebug(string eventName, string message)
        {
            if ((intialized) && (log.IsDebugEnabled))
                    log.Debug(GetFormatMessage(2, eventName + " -> " + message));
        }

        public void LogDebug(object message)
        {
            if ((intialized) && (log.IsDebugEnabled))
                    log.Debug(GetFormatMessage(2, message.ToString()));
        }

        public void LogDebug(object message, Exception ex)
        {
            SetSessionId();
            if ((intialized) && (log.IsDebugEnabled))
                    log.Debug(message, ex);
        }

        public void LogInfo(object message)
        {
            if ((intialized) && (log.IsInfoEnabled))
                    log.Info(message);
        }

        public void LogInfo(string message)
        {
            if ((intialized) && (log.IsInfoEnabled))
                    log.Info(GetFormatMessage(1, message));
        }

        public void LogInfo(object message, Exception ex)
        {
            SetSessionId();
            if ((intialized) && (log.IsInfoEnabled))
                    log.Info(message, ex);
        }

        public void LogWarn(object message)
        {
            SetSessionId();
            if ((intialized) && (log.IsWarnEnabled))
                    log.Warn(message);
        }

        public void LogWarn(object message, Exception ex)
        {
            SetSessionId();
            if ((intialized) && (log.IsWarnEnabled))
                    log.Warn(message, ex);
        }

        public void LogError(object message)
        {
            if ((intialized) && (log.IsErrorEnabled))
                    log.Error(GetFormatMessage(3, message.ToString()));
        }

        public void LogError(object message, Exception ex)
        {
            if ((intialized) && (log.IsErrorEnabled))
                    log.Error(GetFormatMessage(3, message.ToString()), ex);
        }

        public void LogFatal(object message)
        {
            SetSessionId();
            if ((intialized) && (log.IsFatalEnabled))
                    log.Fatal(message);
        }

        public void LogFatal(object message, Exception ex)
        {
            SetSessionId();
            if ((intialized) && (log.IsFatalEnabled))
                    log.Fatal(message, ex);
        }

        public void ClearNdc()
        {
            NDC.Clear();
        }

        public void LogTrack(string pageName, string eventName)
        {
        }

        public void LogTrack(string message, string pageName, string eventName)
        {
        }

        #endregion

        #region "User defined methods"

        public void SetSessionId()
        {
            try
            {
                if ((HttpContext.Current != null) && (HttpContext.Current.Session != null))
                {
                    LogicalThreadContext.Properties["SessionID"] = HttpContext.Current.Session.SessionID;
                    if (HttpContext.Current.Session["SarasLog4NetRequest"] != null)
                        LogicalThreadContext.Properties["UserID"] = HttpContext.Current.Session.SessionID;
                }
            }
            catch (HttpException httpEx)
            {
                log.Error(httpEx.Message, httpEx);
            }
        }

        public void SetSessionId(string userId)
        {
            try
            {
                if (HttpContext.Current != null && HttpContext.Current.Session != null)
                    LogicalThreadContext.Properties["SessionID"] = HttpContext.Current.Session.SessionID;
                LogicalThreadContext.Properties["UserID"] = userId;
            }
            catch (HttpException httpEx)
            {
                log.Error(httpEx.Message, httpEx);
            }
            finally
            {
                userId = null;
            }
        }

        private string GetFormatMessage(Int32 type, string message)
        {
            try
            {
                switch (type)
                {
                    case 1:
                        message = "Info: " + message;
                        break;
                    case 2:
                        message = "Parameters: " + message;
                        break;
                    case 3:
                        message = "Error: " + message;
                        break;
                }                    
            }
            catch (Exception ex)
            {
                LogError(ex.Message, ex);
            }
            return System.Environment.NewLine + "SessionID: " + HttpContext.Current.Session.SessionID + " ReferenceNumber: " + System.Web.HttpContext.Current.Session["RefernceID"] + System.Environment.NewLine + "Method: " + new System.Diagnostics.StackFrame(2).GetMethod().Name + System.Environment.NewLine + message;
        }
        #endregion

    }

    public interface ISarasLog4NetLogger
    {
        void LogDebug(string message);
        void LogDebug(object message);
        void LogDebug(object message, Exception ex);
        void LogDebug(string eventName, string message);
        void LogTrack(string message, string pageName, string eventName);
        void LogTrack(string pageName, string eventName);
        void LogInfo(string message);
        void LogInfo(object message);
        void LogInfo(object message, Exception ex);
        void LogWarn(object message);
        void LogWarn(object message, Exception ex);
        void LogError(object message);
        void LogError(object message, Exception ex);
        void LogFatal(object message);
        void LogFatal(object message, Exception ex);
        void ClearNdc();
    }
}
