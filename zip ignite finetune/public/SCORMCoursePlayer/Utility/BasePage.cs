using System;
using System.Web;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.IO;

namespace CoursePlayer.Utility
{
    public class BasePage : System.Web.UI.Page
    {
        #region Declarations

        private String strCulture = String.Empty;
        SarasLog4NetLogger _Log = new SarasLog4NetLogger();
        public SarasLog4NetLogger Log
        {
            get
            {
                return this._Log;
            }
            set
            {
                this._Log = value;
            }
        }

        #endregion

        #region Constructor

        public BasePage()
        {
            strCulture = GetWebConfigKeyValue("Culture");
            this.Log.InitializeLogger(this.GetType());
        }
        #endregion

        #region Destructor

        ~BasePage()
        {
            strCulture = null;
        }

        #endregion

        #region Methods

        public String GetWebConfigKeyValue(String strKey)
        {
            try
            {
                return System.Configuration.ConfigurationManager.AppSettings[strKey];
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return String.Empty;
            }
            catch (System.Configuration.ConfigurationException cEx)
            {
                Log.LogError(cEx.Message, cEx);
                return String.Empty;
            }
            finally
            {
                strKey = null;
            }
        }
        public Boolean SessionIsOut()
        {
            return (HttpContext.Current.Session["UserSessionData"] == null);
        }
        public DateTime GetUtcDateTime(DateTime suppliedDateTime, String timeZone)
        {
            try
            {
                return (!String.IsNullOrEmpty(timeZone)) ? suppliedDateTime.AddHours(-(Convert.ToDouble(timeZone, CultureInfo.InvariantCulture))) : suppliedDateTime;
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return suppliedDateTime;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return suppliedDateTime;
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
                return suppliedDateTime;
            }
            catch (InvalidCastException icEx)
            {
                Log.LogError(icEx.Message, icEx);
                return suppliedDateTime;
            }
            finally
            {
                timeZone = null;
            }
        }
        public String Internationalization(String strResourceId)
        {
            try
            {
                return ((HttpContext.Current.Session["language"] != null) ? (string)HttpContext.GetGlobalResourceObject("CoursePlayer", strResourceId, new CultureInfo(HttpContext.Current.Session["language"].ToString())) : (string)HttpContext.GetGlobalResourceObject("CoursePlayer", strResourceId, new CultureInfo(GetWebConfigKeyValue("Culture"))));
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return nEx.Message;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return argEx.Message;
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
                return fEx.Message;
            }
            catch (InvalidCastException icEx)
            {
                Log.LogError(icEx.Message, icEx);
                return icEx.Message;
            }
            finally
            {
                strResourceId = null;
            }
        }
        public string GetEncryptedValue(string StrString, string strKey)
        {
            EncryptDecrypt ObjEncDcr;
            try
            {
                if (StrString.Length > 0)
                {
                    ObjEncDcr = new EncryptDecrypt();
                    return ObjEncDcr.Encrypt(StrString.Trim(), strKey.Length > 0 ? strKey : "yugadi2k");
                }
                return String.Empty;
            }
            catch (Exception Ex)
            {
                Log.LogError(Ex.Message, Ex);
                return String.Empty;
            }
            finally
            {
                ObjEncDcr = null;
            }
        }
        public string GetDecryptedValue(string StrString, string strKey)
        {
            EncryptDecrypt objDecrypt;
            try
            {

                if (!string.IsNullOrEmpty(StrString))
                {
                    objDecrypt = new EncryptDecrypt();
                    if (strKey.Length > 0)
                        return objDecrypt.Decrypt(StrString, strKey);
                    else
                        return objDecrypt.Decrypt(StrString, "yugadi2k");
                }
                else
                {
                    return String.Empty;
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return String.Empty;
            }
            finally
            {
                objDecrypt = null;

            }
        }
        #endregion

        #region Class

        public partial class EncryptDecrypt
        {
            public EncryptDecrypt()
            {
            }

            private byte[] Key;
            private byte[] IV = { 18, 52, 86, 120, 144, 171, 205, 239 };

            //public string Encrypt(string stringToEncrypt, string SEncryptionKey)
            //{
            //    DESCryptoServiceProvider ObjDes = new DESCryptoServiceProvider();
            //    MemoryStream ObjMS = new MemoryStream();
            //    CryptoStream ObjCS;
            //    byte[] InputByteArray;
            //    try
            //    {
            //        Key = Encoding.UTF8.GetBytes(SEncryptionKey.Substring(0, 8));
            //        InputByteArray = Encoding.UTF8.GetBytes(stringToEncrypt);
            //        ObjCS = new CryptoStream(ObjMS, ObjDes.CreateEncryptor(Key, IV), CryptoStreamMode.Write);
            //        ObjCS.Write(InputByteArray, 0, InputByteArray.Length);
            //        ObjCS.FlushFinalBlock();
            //        return Convert.ToBase64String(ObjMS.ToArray());
            //    }
            //    catch (Exception Ex)
            //    {
            //        BasePage objBase = new BasePage();
            //        objBase.Log.LogError(Ex.Message, Ex);
            //        objBase = null;
            //        return Ex.Message;                   
            //    }
            //    finally
            //    {
            //        ObjDes = null;
            //        ObjMS = null;
            //        ObjCS = null;
            //        InputByteArray = null;
            //        SEncryptionKey = null;
            //        stringToEncrypt = null;
            //    }
            //}

            //public string Decrypt(string stringToDecrypt, string sEncryptionKey)
            //{
            //    stringToDecrypt = stringToDecrypt.Replace(" ", "+");
            //    DESCryptoServiceProvider ObjDes = new DESCryptoServiceProvider();
            //    MemoryStream ObjMS = new MemoryStream();
            //    byte[] inputByteArray = null;
            //    CryptoStream ObjCS;
            //    try
            //    {
            //        if (!string.IsNullOrEmpty(stringToDecrypt))
            //        {
            //            Key = Encoding.UTF8.GetBytes(sEncryptionKey.Substring(0, 8));
            //            inputByteArray = Convert.FromBase64String(stringToDecrypt);
            //            ObjCS = new CryptoStream(ObjMS, ObjDes.CreateDecryptor(Key, IV), CryptoStreamMode.Write);
            //            ObjCS.Write(inputByteArray, 0, inputByteArray.Length);
            //            ObjCS.FlushFinalBlock();
            //            Encoding encoding = Encoding.UTF8;
            //            return encoding.GetString(ObjMS.ToArray());
            //        }
            //        else
            //            return string.Empty;
            //    }
            //    catch (Exception Ex)
            //    {
            //        BasePage objBase = new BasePage();
            //        objBase.Log.LogError(Ex.Message, Ex);
            //        objBase = null;
            //        return Ex.Message;
            //    }
            //    finally
            //    {
            //        ObjMS = null;
            //        ObjDes = null;
            //        inputByteArray = null;
            //        ObjCS = null;
            //        stringToDecrypt = null;
            //        sEncryptionKey = null;
            //        stringToDecrypt = null;
            //    }
            //}
            public string Encrypt(string plainText, string encryptionKey)
            {
                byte[] clearBytes = Encoding.Unicode.GetBytes(plainText);
                try
                {
                    using (Aes encryptor = Aes.Create())
                    {
                        Rfc2898DeriveBytes pdb = new Rfc2898DeriveBytes(encryptionKey, new byte[] { 0x88, 0x76, 0x56, 0x6e, 0x20, 0x8e, 0x65, 0x64, 0x76, 0x65, 0x64, 0x65, 0x76 });
                        encryptor.Key = pdb.GetBytes(32);
                        encryptor.IV = pdb.GetBytes(16);
                        using (MemoryStream ms = new MemoryStream())
                        {
                            using (CryptoStream cs = new CryptoStream(ms, encryptor.CreateEncryptor(), CryptoStreamMode.Write))
                            {
                                cs.Write(clearBytes, 0, clearBytes.Length);
                                cs.Close();
                            }
                            plainText = Convert.ToBase64String(ms.ToArray());
                        }
                    }
                }
                catch(Exception Ex)
                {
                    BasePage objBase = new BasePage();
                    objBase.Log.LogError(Ex.Message, Ex);                    
                    return Ex.Message;
                }                
                return plainText;
            }

            public string Decrypt(string cipherText, string encryptionKey)
            {
                cipherText = cipherText.Replace(" ", "+");
                byte[] cipherBytes = Convert.FromBase64String(cipherText);
                try
                {                    
                    using (Aes encryptor = Aes.Create())
                    {
                        Rfc2898DeriveBytes pdb = new Rfc2898DeriveBytes(encryptionKey, new byte[] { 0x88, 0x76, 0x56, 0x6e, 0x20, 0x8e, 0x65, 0x64, 0x76, 0x65, 0x64, 0x65, 0x76 });
                        encryptor.Key = pdb.GetBytes(32);
                        encryptor.IV = pdb.GetBytes(16);
                        using (MemoryStream ms = new MemoryStream())
                        {
                            using (CryptoStream cs = new CryptoStream(ms, encryptor.CreateDecryptor(), CryptoStreamMode.Write))
                            {
                                cs.Write(cipherBytes, 0, cipherBytes.Length);
                                cs.Close();
                            }
                            System.Text.Encoding Encoding = System.Text.Encoding.Unicode;
                            cipherText = Encoding.GetString(ms.ToArray());
                        }
                    }
                }
                catch (Exception Ex)
                {
                    BasePage objBase = new BasePage();
                    objBase.Log.LogError(Ex.Message, Ex);
                    return Ex.Message;
                }               
                return cipherText;
            }
        }
        #endregion
    }
}


