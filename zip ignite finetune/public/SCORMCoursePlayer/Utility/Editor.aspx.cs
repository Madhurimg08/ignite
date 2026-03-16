using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using System.Data.SqlClient;
using System.Data;

namespace CoursePlayer.Utility
{
    public partial class Editor : System.Web.UI.Page
    {
        /// <summary>
        /// This Page is used to keep the notes details of the user which he may keep as a reference
        /// or as an work sheet while for particular test or course training
        /// Devoloped By - Mohammed Nayeem - 27 Aug 2010
        /// </summary>

        #region Page load Event
        protected void Page_Load(object sender, EventArgs e)
        {
            if (!IsPostBack)
            {
                if (IsValidQueryStrings())
                {
                    lblCourseName.Text = Request.QueryString["CourseName"].ToString();
                    lblTopicName.Text = Request.QueryString["CurrentNodeText"].ToString();
                }

                //Binding Previous Notes if Anything Saved
                BindPriviousNotes();
            }
        }
        #endregion

        #region METHOD'S
        protected bool IsValidQueryStrings()
        {
            if (Request.QueryString["UserID"] == null || Request.QueryString["UserID"].ToString().Equals(string.Empty))
                return false;
            else if (Request.QueryString["NodeID"] == null || Request.QueryString["NodeID"].ToString().Equals(string.Empty))
                return false;
            else if (Request.QueryString["CourseID"] == null || Request.QueryString["CourseID"].ToString().Equals(string.Empty))
                return false;
            else if (Request.QueryString["CourseName"] == null)
                return false;
            else if (Request.QueryString["CurrentNodeText"] == null)
                return false;
            else
                return true;
        }

        private void BindPriviousNotes()
        {
            DataTable dtNotesDetails = null;
            try
            {
                using (SqlConnection sqlCon = new SqlConnection(System.Configuration.ConfigurationManager.AppSettings["ConnectionString"].ToString()))
                {
                    using (SqlCommand sqlCmd = new SqlCommand("GetUserCourseNotes", sqlCon))
                    {

                        sqlCmd.CommandType = CommandType.StoredProcedure;

                        sqlCmd.Parameters.Add("@UserID", SqlDbType.BigInt).Value = Request.QueryString["UserID"].ToString();
                        sqlCmd.Parameters.Add("@ContentStructureAssetID", SqlDbType.BigInt).Value = Request.QueryString["NodeID"].ToString();
                        sqlCmd.Parameters.Add("@CourseID", SqlDbType.BigInt).Value = Request.QueryString["CourseID"].ToString();

                        sqlCon.Open();
                        SqlDataAdapter sqlAdap = new SqlDataAdapter(sqlCmd);
                        sqlCmd.ExecuteNonQuery();
                        dtNotesDetails = new DataTable();
                        sqlAdap.Fill(dtNotesDetails);

                        if (dtNotesDetails.Rows.Count > 0)
                        {
                            hdnID.Value = dtNotesDetails.Rows[0]["ID"].ToString();
                            txtNodeWorkArea.Text = dtNotesDetails.Rows[0]["Notes"].ToString();
                        }
                        else
                        {
                            hdnID.Value = string.Empty;
                            txtNodeWorkArea.Text = string.Empty;
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Response.Write(ex.Message);
            }

        }
        #endregion

        #region EVENT'S
        protected void btnSaveText_Click(object sender, EventArgs e)
        {
            try
            {
                using (SqlConnection sqlCon = new SqlConnection(System.Configuration.ConfigurationManager.AppSettings["ConnectionString"].ToString()))
                {
                    using (SqlCommand sqlCmd = new SqlCommand("AddUpdateUserCourseNotes", sqlCon))
                    {

                        sqlCmd.CommandType = CommandType.StoredProcedure;

                        if (string.IsNullOrEmpty(hdnID.Value))
                            sqlCmd.Parameters.Add("@ID", SqlDbType.BigInt).Value = DBNull.Value;
                        else
                            sqlCmd.Parameters.Add("@ID", SqlDbType.BigInt).Value = hdnID.Value;
                        sqlCmd.Parameters.Add("@UserID", SqlDbType.BigInt).Value = Request.QueryString["UserID"].ToString();
                        sqlCmd.Parameters.Add("@ContentStructureAssetID", SqlDbType.BigInt).Value = Request.QueryString["NodeID"].ToString();
                        sqlCmd.Parameters.Add("@CourseID", SqlDbType.BigInt).Value = Request.QueryString["CourseID"].ToString();
                        sqlCmd.Parameters.Add("@Notes", SqlDbType.NVarChar).Value = txtNodeWorkArea.Text.Trim();
                        sqlCmd.Parameters.Add("@ReturnID", SqlDbType.BigInt).Direction = ParameterDirection.Output;
                        //sqlCmd.Parameters.Add("@ReturnID", SqlDbType.BigInt).Value = "0";
                        sqlCon.Open();
                        SqlDataAdapter sqlAdap = new SqlDataAdapter(sqlCmd);
                        sqlCmd.ExecuteNonQuery();

                        //Keeping ID now in hidden variable (now it will get updated)
                        if (string.IsNullOrEmpty(hdnID.Value))//If inserting first time
                            hdnID.Value = sqlCmd.Parameters["@ReturnID"].Value.ToString();

                        lblMessage.Text = "Notes Saved Successfully";
                        divMsg.Attributes.Add("class", "CssSuccessMessage");
                        divMsg.Style.Add("display", "");
                    }
                }
            }
            catch (Exception ex)
            {
                Response.Write(ex.Message);
            }
        }
        #endregion
    }
}