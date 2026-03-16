using System;
using System.Web;
using System.Web.Services;
using ServiceProxy.MessagingManager;
using System.Net.Mail;
using CoursePlayer.Utility;

namespace CoursePlayer.Mail
{
    public partial class SendMail : System.Web.UI.Page
    {
        private static readonly SarasLog4NetLogger Log = new SarasLog4NetLogger(typeof(SendMail));

        protected void Page_Load(object sender, EventArgs e)
        {
        }

        [WebMethod(EnableSession = true)]
        public static String[] SendMails(Int64 userId, String strMailType, String strToEmail, String strCcEmail, String strMailSubject, String strMailBody)
        {
            String[] StatusMessage = new String[2];
            if (userId > 0)
            {
                UIFrameWork.Messaging.MessagingManagement objMessagingService;
                CmailRequest objCmailRequest;
                CmailResponse objCmailResponse;
                try
                {

                    if (strMailType == "email")
                    {
                        if (SendEMail(strToEmail.Split(','), strCcEmail.Split(','), null, strMailBody, strMailSubject, true))
                        {
                            StatusMessage[0] = "Message sent successfully";
                            StatusMessage[1] = "CssSuccessMessage";
                        }
                        else
                        {
                            StatusMessage[0] = "Message not sent";
                            StatusMessage[1] = "CssErrorMessage";
                        }
                    }
                    else if (strMailType == "cmail")
                    {
                        objCmailRequest = new CmailRequest();
                        objCmailRequest.ID = 1;
                        objCmailRequest.To = strToEmail.Split(',');
                        if (!String.IsNullOrEmpty(strCcEmail))
                            objCmailRequest.Cc = strCcEmail.Split(',');
                        objCmailRequest.IsSpecialFolder = true;
                        objCmailRequest.FolderID = 1;

                        objCmailRequest.Body = strMailBody;
                        objCmailRequest.Subject = strMailSubject;
                        objCmailRequest.Action = CmailRequestCmailAction.SendCmail;
                        objCmailRequest.Date = System.DateTime.Now.Date;

                        objMessagingService = new UIFrameWork.Messaging.MessagingManagement();
                        objCmailResponse = objMessagingService.ManageCmail(userId, objCmailRequest);

                        if (objCmailResponse != null && objCmailResponse.ResponseStatus != null && objCmailResponse.ResponseStatus.OperationStatusCode == StatusCode.FullSuccess)
                        {
                            StatusMessage[0] = "Message sent successfully";
                            StatusMessage[1] = "CssSuccessMessage";
                        }
                        else
                        {
                            StatusMessage[0] = "Message not sent";
                            StatusMessage[1] = "CssErrorMessage";
                        }
                    }
                }
                catch (Exception ex)
                {
                    Log.LogError(ex.Message, ex);
                    StatusMessage[0] = "Message not sent";
                    StatusMessage[1] = "CssErrorMessage";
                }
                finally
                {
                    objMessagingService = null;
                }
            }
            else
            {
                StatusMessage[0] = "Message not sent";
                StatusMessage[1] = "CssErrorMessage";
            }
            return StatusMessage;
        }

        public static bool SendEMail(String[] strTo, String[] strCc, String[] strBcc, String strBody, String strSubject, Boolean IsBodyHtml)
        {
            Utility.BasePage objBasePage = new Utility.BasePage();
            SmtpClient smptClient = null;
            System.Net.NetworkCredential objCredentials = null;
            String strSmtpUserName = String.Empty;
            String strSmtpPassword = String.Empty;

            try
            {
                int i;
                using (MailMessage mail = new System.Net.Mail.MailMessage())
                {
                    if (strTo != null && strTo.Length > 0)
                    {
                        for (i = 0; i < strTo.Length; i++)
                        {
                            if (!string.IsNullOrEmpty(strTo[i]))
                                mail.To.Add(strTo[i]);
                        }
                    }

                    if (strCc != null && strCc.Length > 0)
                    {
                        for (i = 0; i < strCc.Length; i++)
                        {
                            if (!string.IsNullOrEmpty(strCc[i]))
                                mail.CC.Add(strCc[i]);
                        }
                    }

                    if (strBcc != null && strBcc.Length > 0)
                    {
                        for (i = 0; i < strBcc.Length; i++)
                        {
                            if (!string.IsNullOrEmpty(strBcc[i]))
                                mail.Bcc.Add(strBcc[i]);
                        }
                    }

                    mail.Priority = System.Net.Mail.MailPriority.High;
                    mail.IsBodyHtml = IsBodyHtml;
                    mail.Subject = strSubject;
                    mail.Body = strBody;

                    smptClient = new System.Net.Mail.SmtpClient();
                    strSmtpUserName = objBasePage.GetWebConfigKeyValue("SMTPUSERNAME");
                    strSmtpPassword = objBasePage.GetWebConfigKeyValue("SMTPPASSWORD");
                    if (!String.IsNullOrEmpty(strSmtpUserName) && !String.IsNullOrEmpty(strSmtpPassword))
                    {
                        objCredentials = new System.Net.NetworkCredential(strSmtpUserName, strSmtpPassword);
                        smptClient.UseDefaultCredentials = false;
                        smptClient.Credentials = objCredentials;
                    }
                    smptClient.EnableSsl = Convert.ToBoolean(System.Configuration.ConfigurationManager.AppSettings["SMTPSSL"]);
                    smptClient.Send(mail);
                }
            }
            catch (HttpException httpException)
            {
                Log.LogError(httpException.Message, httpException);
                return false;
            }
            catch (SmtpException smtpEx)
            {
                Log.LogError(smtpEx.Message, smtpEx);
                return false;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return false;
            }
            catch (InvalidCastException icEx)
            {
                Log.LogError(icEx.Message, icEx);
                return false;
            }
            finally
            {
                smptClient = null;
                objBasePage = null;
                objCredentials = null;
                strSmtpUserName = null;
                strSmtpPassword = null;
            }
            return true;
        }
    }
}
