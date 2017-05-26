/**
 * Created by benyue.liu on 2017/5/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {getFormConfig} from './reportFormConfigIndex';
import {getDataSourceConfig} from './dataSourceConfig/configIndex';
import {Tree,Button,message} from 'antd';
const TreeNode = Tree.TreeNode;
import FormSetControl from './FormSetControl';

class AttributesSettingControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedKey: '',
            attributesSetting: null
        };
    }

    render(){
        const {pageId,type,state,dataSource,lang} = this.props;
        const {selectedKey,attributesSetting} = this.state;
        if(!attributesSetting){
            return null;
        }
        let attributeList = [];
        let formConfig = [];
        let pageAttributes = [];
        let currentFormItems = [];
        let formLevel = "";
        let isGroup = false;
        const treeNodes = [];
        const {pages,attributes,dataSources} = attributesSetting || {};
        if("report_one" == selectedKey){
            currentFormItems = attributes;
            formLevel = "report";
        }
        if(type == "dataSource"){
            dataSources && dataSources.forEach(item => {
                if("dataSource_"+item.id == selectedKey){
                    formLevel = "dataSource";
                    attributeList = item.attributes;
                    formConfig = getDataSourceConfig(lang,item.type);
                }
                treeNodes.push(<TreeNode key={"dataSource_"+item.id} title={item.name}/>);
            });
        }else if(type == "components"){
            const pageNodes = [];
            pages && pages.forEach(page => {
                if("page_"+page.id == selectedKey){
                    formLevel = "page";
                    currentFormItems = page.attributes;
                }
                if(pageId == page.id){
                    const components = page.components;
                    pageAttributes = page.attributes;
                    const componentNodes = [];
                    components && components.forEach((component,index) => {
                        if("component_"+component.id == selectedKey){
                            isGroup = true;
                            formLevel = "component";
                            attributeList = component.attributes;
                            formConfig = getFormConfig(lang,component.type);
                        }
                        componentNodes.push(<TreeNode key={"component_"+component.id} title={"Component_"+index} />);
                    });
                    pageNodes.push(<TreeNode key={"page_"+page.id} title="Page">{componentNodes}</TreeNode>);
                }
            });
            if(attributes){
                treeNodes.push(<TreeNode key="report_one" title="Report">{pageNodes}</TreeNode>);
            }
        }
        const attributeObj = {};
        attributeList && attributeList.forEach(attribute => {
            attributeObj[attribute.name] = attribute;
        });
        formConfig && formConfig.forEach(item => {
            const attribute = attributeObj[item.name];
            const {value,valueSource,sourceFieldName} = attribute || {};
            item.valueSource = valueSource || 'specified';
            if(!valueSource || valueSource == 'specified'){
                item.value = value;
            }else{
                item.sourceFieldName = sourceFieldName;
            }
            if(selectedKey.indexOf("component_") > -1){
                currentFormItems.push(item);
            }else if(selectedKey.indexOf("dataSource_") > -1){
                currentFormItems.push(item);
            }
        });

        return(
            <div>
                <div className="v-attribute-component-tree">
                    <Tree showLine={true} defaultExpandAll={true} selectedKeys={[selectedKey]}
                          onSelect={this.handleSelectTreeNode.bind(this)}>
                        {treeNodes}
                    </Tree>
                </div>
                <div className="v-attribute-component-form">
                    <FormSetControl state={state} formItems={currentFormItems} reportFormItems={attributes} dataSource={dataSource}
                                    level={formLevel} isGroup={isGroup} pageFormItems={pageAttributes}
                                    onChange={this.handleListenCurrentFormChange.bind(this)}/>
                </div>
                <div className="v-attribute-component-btn v-toolbar">
                    <Button>{lang.ok}</Button>
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.pageId != this.props.pageId){
            this.setState({
                selectedKey: nextProps.pageId ? "page_"+nextProps.pageId : nextProps.pageId
            });
        }else if(nextProps.componentId != this.props.componentId){
            this.setState({
                selectedKey: nextProps.componentId ? "component_"+nextProps.componentId : nextProps.componentId
            });
        }
        if(nextProps.reportTpl != this.props.reportTpl){
            this.setState({
                attributesSetting: nextProps.reportTpl
            });
        }
    }

    handleSelectTreeNode(keys){
        this.setState({
            selectedKey: keys[0]
        });
    }

    handleListenCurrentFormChange(formItems){
        const {pageId,type} = this.props;
        const {selectedKey,attributesSetting} = this.state;
        const tpl = attributesSetting ? Object.assign({},attributesSetting) : {};
        if(selectedKey){
            const {pages,dataSources} = tpl;
            if("report_one" == selectedKey){
                tpl.attributes = formItems;
            }
            if(type == "dataSource"){
                dataSources && dataSources.forEach(item => {
                    if("dataSource_"+item.id == selectedKey){
                        item.attributes = formItems;
                    }
                });
                tpl.dataSources = dataSources;
            }else if(type == "components") {
                pages && pages.forEach(page => {
                    if ("page_" + page.id == selectedKey) {
                        page.attributes = formItems;
                    } else {
                        if (pageId == page.id) {
                            const components = page.components;
                            components && components.forEach((component, index) => {
                                if ("component_" + component.id == selectedKey) {
                                    component.attributes = formItems;
                                }
                            });
                            page.components = components;
                        }
                    }
                });
                tpl.pages = pages;
            }
            this.setState({
                attributesSetting: tpl
            })
        }
    }
}

export default reduxUtility.connectComponent({
    component: AttributesSettingControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});
