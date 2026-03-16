using System;
using System.Globalization;
using CoursePlayer.Utility;



namespace CoursePlayer
{
    public partial class Login : Utility.BasePage
    {
        public BasePage objbase { get; set; }
        protected void Page_Load(object sender, EventArgs e)
        {
             objbase = new BasePage();
        }
    }
}
