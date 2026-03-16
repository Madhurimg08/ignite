var cnt_Org = 0;   
var NodeTraversePath = "";
var isFirstTime = "true";           
function deleteAllChild(TreeNodeID)
{   
    try
    {  
        var node = document.getElementById(TreeNodeID);
        var childContainer = node.parentNode.parentNode.parentNode.nextSibling;
        if (childContainer != null ){
            var parentContainer = childContainer.parentNode;
            if (parentContainer){		            
                parentContainer.removeChild(childContainer);		            
                var nextNode = ob_getNextSiblingOfNode( node );
                var image = node.parentNode.firstChild.firstChild;	            
		        
                image.src = image.src.toLowerCase();
                if ( nextNode == null ){
                    if ( image.src.indexOf("minus_r") >= 0){
                        image.src = image.src.replace("minus_r","hr_L");
                    }else if ( image.src.indexOf("minus_l") >= 0){
                        image.src = image.src.replace("minus_l","hr_L");
                    }else if ( image.src.indexOf("minus") >= 0){
                        image.src = image.src.replace("minus","hr_L");
                    }else if ( image.src.indexOf("plusik_l") >= 0){
                        image.src = image.src.replace("plusik_l","hr_L");
                    }else if ( image.src.indexOf("plusik") >= 0){
                        image.src = image.src.replace("plusik","hr_L");
                    }
                }else{
                    if ( image.src.indexOf("minus_r") >= 0){
                        image.src = image.src.replace("minus_r","hr");
                    }else if ( image.src.indexOf("minus_l") >= 0){
                        image.src = image.src.replace("minus_l","hr");
                    }else if ( image.src.indexOf("minus") >= 0){
                        image.src = image.src.replace("minus","hr");
                    }else if ( image.src.indexOf("plusik_l") >= 0){
                        image.src = image.src.replace("plusik_l","hr");
                    }else if ( image.src.indexOf("plusik") >= 0){
                        image.src = image.src.replace("plusik","hr");
                    }
                }        		        
            }
        }
    }
    catch(ex)
    {
        alert("exception in deleteAllChild" + ex.message);
    }        
}          
function InitializeTree()
{ 
    try
    {     
         if(contentStructure != null)
         {             
           var SelectDDL = document.getElementById("ddlSelectOrganization");                                   
            if(contentStructure.children != null && contentStructure.children != "")
            {
              for(cntorg=0; cntorg < contentStructure.children.length; cntorg++)
              {      
                  if(contentStructure[contentStructure.children[cntorg]].type == "organization")
                  {
                    var oOption = document.createElement("OPTION");
                    if(contentStructure[contentStructure.children[cntorg]].title != null && contentStructure[contentStructure.children[cntorg]].title != "")
                    {
                        if(contentStructure[contentStructure.children[cntorg]].title.length > 30)
                        {
                            ddltext = contentStructure[contentStructure.children[cntorg]].title;
                            ddltext = ddltext.substring(0,30);
                            oOption.text = ddltext;
                        }
                        else
                        {
                            oOption.text=contentStructure[contentStructure.children[cntorg]].title;
                        }                            
                        oOption.value=contentStructure.children[cntorg];                        
                    }
                    if(contentStructure[contentStructure.children[cntorg]].isdefault == "true")
                    {
                     oOption.selected = "selected";                     
                    }                  
                    //upd(SelectDDL, oOption.text);                    
                    SelectDDL.options.add(oOption,cnt_Org);
                    cnt_Org++;                
                  }
                  else if(contentStructure[contentStructure.children[cntorg]].type == "manifest")
                  {
                    BindSubManifestsOrganization(contentStructure[contentStructure.children[cntorg]].id, SelectDDL);
                  }
              }
            } 
         }
    }
    catch(ex)
    {
        alert("exception in InitializeTree" + ex.message);
    }
}

//var selOptions = [];
//function get_options (selObject) 
//{
//    var tmp = [];
//    for (var i = 0; i < selObject.length; i++) 
//    {
//        tmp[tmp.length] = selObject[i].text;
//    }
//    return tmp;
//}

//function upd(selObject, v) 
//{
//    selOptions = get_options(selObject.options);
//    selOptions[selOptions.length] = v;
//    selOptions.sort();
//    selObject.length = 0;
//    var selected = 0;
//    for (var i = 0; i < selOptions.length; i++) 
//    {
//        if (selOptions[i] == v) selected = i;
//        selObject[selObject.length] = new Option(selOptions[i]);
//    }
//    selObject.selectedIndex = selected;
//}

function BindItemTree(ItemIdentifier)
{
    try
    {
         isFirstTime = "false";         
         NodeTraversePath += ItemIdentifier + ",";
         if(contentStructure[ItemIdentifier] != null)
         {
            if(contentStructure[contentStructure[ItemIdentifier].parent].type == "organization")
            {
                document.getElementById("ddlSelectOrganization").value = contentStructure[contentStructure[ItemIdentifier].parent].id;                
                BinddefaultcontentStructure(contentStructure[contentStructure[ItemIdentifier].parent].id);                
                csids = NodeTraversePath.split(",");
                for(Tpathcnt=csids.length-1; Tpathcnt > 0; Tpathcnt--)
                {
                   if(csids[Tpathcnt] != "")
                   { 
                     ob_OnNodeExpand(csids[Tpathcnt], false);                     
                   }
                }                                
            }
            else
            { 
                BindItemTree(contentStructure[contentStructure[ItemIdentifier].parent].id);
            }
         }
    }
    catch(ex)
    {
      alert("exception in BindItemTree" + ex.message);
    }
} 
function LaunchCourse(NodeID)
{
    try
    {
        if(contentStructure[NodeID].url != null && contentStructure[NodeID].url != "")
        {              
           hrefPath=document.getElementById("hdnApplnPath").value+contentStructure[NodeID].url + contentStructure[NodeID].parameters;           
           document.getElementById("contentPlayerIFrame").src = hrefPath;
        }
    }        
    catch(ex)
    {
        alert("exception in LaunchCourse" + ex.message);
    }
}  
function BindSubManifestsOrganization(SubManifestID, SelectDDL)
{   
    try
    {    
        if(contentStructure[SubManifestID].children != null && contentStructure[SubManifestID].children != "")
        {
          for(cntorg=0; cntorg < contentStructure[SubManifestID].children.length; cntorg++)
          { 
               if(contentStructure[contentStructure[SubManifestID].children[cntorg]].type == "organization")
              {
                var oOption = document.createElement("OPTION");
                oOption.text=contentStructure[contentStructure[SubManifestID].children[cntorg]].title;
                oOption.value=contentStructure[contentStructure[SubManifestID].children[cntorg]].id;                    
                SelectDDL.options.add(oOption,cnt_Org);
                cnt_Org++;                
              }
              else if(contentStructure[contentStructure[SubManifestID].children[cntorg]].type == "manifest")
              {
                BindSubManifestsOrganization(contentStructure[SubManifestID].children[cntorg], SelectDDL);
              }
          }
        } 
     } 
    catch(ex)
    {
        alert("exception in BindSubManifestsOrganization" + ex.message);
    }          
}
function SelectedNodeChange(SelectedNode, Istrigger)
{ 
   try
   {
        if(contentStructure[SelectedNode.id] != null)
        {    
            if(Istrigger == "true")
            {
                 if(contentStructure[SelectedNode.id].children == null || contentStructure[SelectedNode.id].children == "")
                 {
                    SequencingNavigation("Choice{target="+SelectedNode.id+"}");                   
                    return false;
                 }
            }
        }
   }
   catch(ex)
   {
      alert("exception in SelectedNodeChange" + ex.message);
   }      
}   
function ob_OnNodeExpand(id, dynamic)
{ 
  try
  {  
    if(contentStructure[id] != null)
       {
            if(contentStructure[id].children != null)
            {
                    for(i=0; i < contentStructure[id].children.length; i++)
                    {
                       if((contentStructure[contentStructure[id].children[i]]) != null)
                       {
                            var parentId = contentStructure[contentStructure[id].children[i]].id;
                            if(document.getElementById(contentStructure[contentStructure[id].children[i]].id) == null)
                            {                            
                              if(contentStructure[contentStructure[id].children[i]].isvisible == "true")
                              {                                
                                ob_t2_Add(id, contentStructure[contentStructure[id].children[i]].id, contentStructure[contentStructure[id].children[i]].title, 1, "folder.gif", null);                                                             
                                if(document.getElementById("dummy"+id) != null)
                                {
                                  ob_t2_Remove("dummy"+id);
                                } 
                                if(contentStructure[parentId].children != null && contentStructure[parentId].children != "")
                                {   
                                        if(document.getElementById("dummy"+parentId) == null)
                                        {                                     
                                            ob_t2_Add(parentId, "dummy"+parentId, "dummy", 0, "org_icn.gif", null);                         
                                            ob_tall(0, parentId);                                     
                                        }
                                }                                                                           
                              }
                              else if(document.getElementById("dummy"+id) != null)
                                {
                                  ob_t2_Remove("dummy"+id);
                                } 
                            }
                        }                                
                     }
            }
       }  
    }
   catch(ex)
   {
     alert("exception in ob_OnNodeExpand" + ex.message);
   }           
}
function ob_OnNodeCollapse(id)
{    
}
function BindCS_SelectedOrganization()
{ 
   try
   {  
    var SelectDDL = document.getElementById("ddlSelectOrganization");         
    var TreeSelected = document.getElementById("root_tree1");
    var Chilnodecount = ob_getChildCount(TreeSelected);        
        if(Chilnodecount > 0)
        {            
            deleteAllChild("root_tree1");
        }
      if(contentStructure[SelectDDL.value] != null)
       {
         if(contentStructure[SelectDDL.value].type == "organization")             
         {  
            if(contentStructure[SelectDDL.value].children != null && contentStructure[SelectDDL.value].children != "")
            {                
                 for(chCnt=0; chCnt < contentStructure[SelectDDL.value].children.length; chCnt++)
                    {
                        if(contentStructure[contentStructure[SelectDDL.value].children[chCnt]].isvisible == "true")
                        {
                             ob_t2_Add("root_tree1", contentStructure[contentStructure[SelectDDL.value].children[chCnt]].id, contentStructure[contentStructure[SelectDDL.value].children[chCnt]].title, 1, "folder.gif", null);
                             if(contentStructure[contentStructure[SelectDDL.value].children[chCnt]].children != null && contentStructure[contentStructure[SelectDDL.value].children[chCnt]].children != "")
                              {
                                    ob_t2_Add(contentStructure[contentStructure[SelectDDL.value].children[chCnt]].id, "dummy"+contentStructure[contentStructure[SelectDDL.value].children[chCnt]].id, "dummy", 0, "org_icn.gif", null);                         
                                    ob_tall(0, contentStructure[contentStructure[SelectDDL.value].children[chCnt]].id);
                              } 
                        }
                    }                  
             }
          }             
       } 
   }
   catch(ex)           
   {
     alert("exception in BindCS_SelectedOrganization" + ex.message);   
   }
}       
function BinddefaultcontentStructure(OrgID)
{   
   try
   {
    var TreeSelected = document.getElementById("root_tree1");
    var Chilnodecount = ob_getChildCount(TreeSelected);        
        if(Chilnodecount > 0)
        {            
           deleteAllChild("root_tree1");
        }
      if(contentStructure[OrgID] != null)
       {
         if(contentStructure[OrgID].type == "organization")             
         {
            if(contentStructure[OrgID].children != null && contentStructure[OrgID].children != "")
            {                
                 for(chCnt=0; chCnt < contentStructure[OrgID].children.length; chCnt++)
                    {
                        if(contentStructure[contentStructure[OrgID].children[chCnt]].isvisible == "true")
                        {
                             ob_t2_Add("root_tree1", contentStructure[contentStructure[OrgID].children[chCnt]].id, contentStructure[contentStructure[OrgID].children[chCnt]].title, 1, "folder.gif", null);
                             if(contentStructure[contentStructure[OrgID].children[chCnt]].children != null && contentStructure[contentStructure[OrgID].children[chCnt]].children != "")
                              {
                                    ob_t2_Add(contentStructure[contentStructure[OrgID].children[chCnt]].id, "dummy"+contentStructure[contentStructure[OrgID].children[chCnt]].id, "dummy", 0, "org_icn.gif", null);                         
                                    ob_tall(0, contentStructure[contentStructure[OrgID].children[chCnt]].id);
                              } 
                         }
                    }                  
             }
          }             
       }
   }
   catch(ex)           
   {
    alert("exception in BinddefaultcontentStructure" + ex.message);   
   }            
}   
function EnableDisable(SelectedItemID)
{ 
  try
  {
      if(contentStructure[SelectedItemID].hideLMSUI != null)
      {
        EnableALL();    
        for(lmscnt = 0; lmscnt < contentStructure[SelectedItemID].hideLMSUI.length; lmscnt++)
        {
            EnableDisableLMSUIButtons(contentStructure[SelectedItemID].hideLMSUI[lmscnt]);
        }        
      }
  }
  catch(ex)           
  {
    alert("exception in EnableDisable" + ex.message);   
  }  
}
function EnableALL()
{
 try
 {
     btn_continue.enable();
     btn_previous.enable();
     btn_exit.enable();
     btn_exitall.enable();
     btn_abandon.enable();
     btn_abandonall.enable();
     btn_suspendall.enable();     
  }
  catch(ex)
  {
    alert("exception in EnableALL" + ex.message);   
  }
}
function DisEnableALL()
{
 try
  {
     btn_continue.disable();
     btn_previous.disable();
     btn_exit.disable();
     btn_exitall.disable();
     btn_abandon.disable();
     btn_abandonall.disable();
     btn_suspendall.disable();     
  } 
  catch(ex)
  {
    alert("exception in DisEnableALL" + ex.message);   
  }
}
function EnableDisableLMSUIButtons(LMSToken, IsDisabled)
{
   try
   { 
     switch(LMSToken)
     {
       case "continue":
                       btn_continue.disable();
                       break;
       case "previous":
                       btn_previous.disable();
                       break;
       case "exit":
                       btn_exit.disable();
                       break;
       case "exitall":
                       btn_exitall.disable();
                       break;
       case "abandon":
                       btn_abandon.disable();
                       break;
       case "abandonall":
                       btn_abandonall.disable();
                       break;
       case "suspendall":
                       btn_suspendall.disable();
                       break;
     }
   }                
   catch(ex)           
   {
     alert("exception in EnableDisableLMSUIButtons" + ex.message);   
   }
}
function butClick(id)
{  
 try
 {
 var treeSelectedNode = document.getElementById(tree_selected_id);
 switch(id.r)
     {
       case "btn_continue":
                         SequencingNavigation("Continue");
                         break;
       case "btn_previous":
                         SequencingNavigation("Previous");
                         break;
       case "btn_exit":
                         SequencingNavigation("Exit");                           
                         break;
       case "btn_exitall":
                         SequencingNavigation("ExitAll");
                         break;
       case "btn_abandon":
                         SequencingNavigation("Abondon");                           
                         break;
       case "btn_abandonall":
                         SequencingNavigation("AbondonAll");                           
                         break;
       case "btn_suspendall":
                         SequencingNavigation("SuspendAll");                           
                         break;
     }  
  }  
  catch(ex)           
  {
    alert("exception in butClick" + ex.message);   
  }
}
