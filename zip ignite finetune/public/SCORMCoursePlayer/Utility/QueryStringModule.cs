using System;
using System.IO;
using System.Web;
using System.Text;
using System.Security.Cryptography;
using CoursePlayer.Utility;
namespace CoursePlayer.Utility
{
    public class QueryStringValidation : IHttpModule
    {
        #region IHttpModule Members

        public void Dispose()
        {
            // Nothing to dispose
        }

        public void Init(HttpApplication context)
        {
            context.BeginRequest += new EventHandler(context_BeginRequest);
        }

        #endregion

        private const string PARAMETER_NAME = "enc=";
        private const string ENCRYPTION_KEY = "key";
        private static readonly SarasLog4NetLogger Log = new SarasLog4NetLogger(typeof(QueryStringValidation));

        static void context_BeginRequest(object sender, EventArgs e)
        {
            HttpContext context = HttpContext.Current;
            if (ValidateFormObjects())
                return;

            if (context.Request.Url.OriginalString.Contains("aspx") && context.Request.RawUrl.Contains("?"))
            {
                string query = ExtractQuery(context.Request.RawUrl);
                string path = GetVirtualPath();

                if (query.StartsWith(PARAMETER_NAME, StringComparison.OrdinalIgnoreCase))
                {
                    // Decrypts the query string and rewrites the path.
                    string rawQuery = query.Replace(PARAMETER_NAME, string.Empty);
                    string decryptedQuery = Decrypt(rawQuery);
                    context.RewritePath(path, string.Empty, decryptedQuery);
                }
                else if (context.Request.HttpMethod == "GET")
                {
                    // Encrypt the query string and redirects to the encrypted URL.
                    // Remove if you don't want all query strings to be encrypted automatically.
                    string encryptedQuery = Encrypt(query);
                    context.Response.Redirect(path + encryptedQuery);
                }
            }
        }

        /// <summary>
        /// Parses the current URL and extracts the virtual path without query string.
        /// </summary>
        /// <returns>The virtual path of the current URL.</returns>
        private static string GetVirtualPath()
        {
            string path = HttpContext.Current.Request.RawUrl;
            path = path.Substring(0, path.IndexOf("?"));
            path = path.Substring(path.LastIndexOf("/") + 1);
            return path;
        }

        /// <summary>
        /// Parses a URL and returns the query string.
        /// </summary>
        /// <param name="url">The URL to parse.</param>
        /// <returns>The query string without the question mark.</returns>
        private static string ExtractQuery(string url)
        {
            int index = url.IndexOf("?") + 1;
            return url.Substring(index);
        }

        #region Encryption/decryption

        /// <summary>
        /// The salt value used to strengthen the encryption.
        /// </summary>
        private readonly static byte[] SALT = Encoding.ASCII.GetBytes(ENCRYPTION_KEY.Length.ToString());

        /// <summary>
        /// Encrypts any string using the Rijndael algorithm.
        /// </summary>
        /// <param name="inputText">The string to encrypt.</param>
        /// <returns>A Base64 encrypted string.</returns>
        public static string Encrypt(string inputText)
        {
            ICryptoTransform encryptor = null;
            MemoryStream memoryStream = null;
            CryptoStream cryptoStream = null;
            RijndaelManaged rijndaelCipher = null;

            try
            {
                byte[] plainText = Encoding.Unicode.GetBytes(inputText);
                PasswordDeriveBytes SecretKey = new PasswordDeriveBytes(ENCRYPTION_KEY, SALT);
                rijndaelCipher = new RijndaelManaged();
                using (encryptor = rijndaelCipher.CreateEncryptor(SecretKey.GetBytes(32), SecretKey.GetBytes(16)))
                {
                    using (memoryStream = new MemoryStream())
                    {
                        using (cryptoStream = new CryptoStream(memoryStream, encryptor, CryptoStreamMode.Write))
                        {
                            cryptoStream.Write(plainText, 0, plainText.Length);
                            cryptoStream.FlushFinalBlock();
                            return "?" + PARAMETER_NAME + Convert.ToBase64String(memoryStream.ToArray());
                        }
                    }
                }
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return inputText;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return inputText;
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
                return inputText;
            }
            catch (HttpException httpEx)
            {
                Log.LogError(httpEx.Message, httpEx);
                return inputText;
            }
            catch (CryptographicException crypEx)
            {
                Log.LogError(crypEx.Message, crypEx);
                return inputText;
            }
            catch (NotSupportedException nsEx)
            {
                Log.LogError(nsEx.Message, nsEx);
                return inputText;
            }
            finally
            {
                if (encryptor != null)
                    encryptor.Dispose();
                if (memoryStream != null)
                    memoryStream.Close();
                if (cryptoStream != null)
                    cryptoStream.Close();
                if (rijndaelCipher != null)
                    rijndaelCipher.Clear();
            }
        }

        /// <summary>
        /// Decrypts a previously encrypted string.
        /// </summary>
        /// <param name="inputText">The encrypted string to decrypt.</param>
        /// <returns>A decrypted string.</returns>
        public static string Decrypt(string inputText)
        {
            RijndaelManaged rijndaelCipher = null;
            ICryptoTransform decryptor = null;
            MemoryStream memoryStream = null;
            CryptoStream cryptoStream = null;

            try
            {
                byte[] encryptedData = Convert.FromBase64String(inputText);
                PasswordDeriveBytes secretKey = new PasswordDeriveBytes(ENCRYPTION_KEY, SALT);

                rijndaelCipher = new RijndaelManaged();
                using (decryptor = rijndaelCipher.CreateDecryptor(secretKey.GetBytes(32), secretKey.GetBytes(16)))
                {
                    using (memoryStream = new MemoryStream(encryptedData))
                    {
                        using (cryptoStream = new CryptoStream(memoryStream, decryptor, CryptoStreamMode.Read))
                        {
                            byte[] plainText = new byte[encryptedData.Length];
                            int decryptedCount = cryptoStream.Read(plainText, 0, plainText.Length);
                            return Encoding.Unicode.GetString(plainText, 0, decryptedCount);
                        }
                    }
                }
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return inputText;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return inputText;
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
                return inputText;
            }
            catch (HttpException httpEx)
            {
                Log.LogError(httpEx.Message, httpEx);
                return inputText;
            }
            catch (CryptographicException crypEx)
            {
                Log.LogError(crypEx.Message, crypEx);
                return inputText;
            }
            catch (NotSupportedException nsEx)
            {
                Log.LogError(nsEx.Message, nsEx);
                return inputText;
            }
            finally
            {
                if (decryptor != null)
                    decryptor.Dispose();
                if (memoryStream != null)
                    memoryStream.Close();
                if (cryptoStream != null)
                    cryptoStream.Close();
                if (rijndaelCipher != null)
                    rijndaelCipher.Clear();
            }
        }

        #endregion

        #region QueryString/Cookie/Form Validations

        private static bool ValidateFormObjects()
        {
            HttpContext context = HttpContext.Current;
            context.Request.ValidateInput();

            try
            {
                object QUERY = context.Request.QueryString;
            }
            catch (HttpRequestValidationException ex)
            {
                Log.LogError(ex.Message, ex);
                OnInvalidQueryStringException();
                return true;
            }

            try
            {
                object COOKIES = context.Request.Cookies;
            }
            catch (HttpRequestValidationException ex)
            {
                Log.LogError(ex.Message, ex);
                OnInvalidQueryStringException();
                return true;
            }

            try
            {
                object FORM = context.Request.Form;
            }
            catch (HttpRequestValidationException ex)
            {
                Log.LogError(ex.Message, ex);
                OnInvalidQueryStringException();
                return true;
            }
            return false;
        }

        private static void OnInvalidQueryStringException()
        {
            HttpContext.Current.Response.Redirect(HttpContext.Current.Request.ApplicationPath + "/DefaultScormPlayer.aspx?msg=invaliddata", false);
        }

        #endregion
    }
}