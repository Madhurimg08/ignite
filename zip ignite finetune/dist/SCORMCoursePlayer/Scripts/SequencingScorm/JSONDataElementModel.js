var dataModelElements;
try
{
    dataModelElements=eval('('+document.getElementById("hdnScormRTE").value+')');    
}
catch(ex)
{
    document.getElementById("hdnScormRTE").value="{}";
    dataModelElements=eval('('+document.getElementById("hdnScormRTE").value+')');
}