/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {getFormConfig} from './reportFormConfigIndex';
import {getDataSourceConfig} from './dataSourceConfig/configIndex';
import {Tabs} from 'antd';
const TabPane = Tabs.TabPane;
import AttributesForm from './AttributesForm';
import PageComponentsTree from './PageComponentsTree';
import ReportDataSourcesTree from './ReportDataSourcesTree';
import {getMastPageInitConfig} from './mastPageFormInitConfig';
import {getPageInitConfig} from './pageFormInitConfig';
import {getReportInitConfig} from './reportFormInitConfig';

class ReportParamsSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedTabKey: "components"
        };
    }

    render(){
        const {lang,state,reportTpl,pageIndex,dataSource,selectedKey,params,pageSetting,pageType} = this.props;
        const {selectedTabKey} = this.state;
        let formConfig = [];
        let pageAttributes = [];
        let dataSourcesJson = {};
        let currentFormItems = {};
        let formLevel = "";
        let attributeObj = {};
        let isGroup = false;
        let currentPage = null;
        let currentMastPage = null;
        let currentComponentType = null;
        const {pages,attributes,dataSources,mastPages} = reportTpl || {};
        if("report_one" == selectedKey){
            currentFormItems = attributes;
            const {partId} = params || {};
            const reportConfig = getReportInitConfig(lang,partId);
            reportConfig && reportConfig.forEach(config => {
                if(config.isDeleted){
                    return;
                }
                const currentReportAttribute = currentFormItems[config.name];
                if(!currentReportAttribute){
                    currentFormItems[config.name] = config;
                }else{
                    currentFormItems[config.name] = Object.assign({},config,currentReportAttribute,{controlProps: config.controlProps});
                }
            });
            formLevel = "report";
        }
        dataSources && Object.keys(dataSources).forEach(key => {
            const {type,name} = dataSources[key];
            const dataSourceList = dataSourcesJson[type] || [];
            dataSourceList.push({value: name,name: name});
            dataSourcesJson[type] = dataSourceList;
            if(key == selectedKey){
                formLevel = "dataSource";
                attributeObj = dataSources[key].attributes;
                formConfig = getDataSourceConfig(lang,type);
            }
        });
        if(pageType == 'mastPage'){
            if(mastPages && pageIndex != null){
                currentMastPage = mastPages[pageIndex];
                if(currentMastPage){
                    if("current_page" == selectedKey){
                        formLevel = "page";
                        currentFormItems = currentMastPage.attributes;
                        const mastPageConfig = getMastPageInitConfig(lang);
                        mastPageConfig && mastPageConfig.forEach(mastPageConfig => {
                            if(mastPageConfig.isDeleted){
                                return;
                            }
                            const currentMastPageAttribute = currentFormItems[mastPageConfig.name];
                            if(!currentMastPageAttribute){
                                currentFormItems[mastPageConfig.name] = mastPageConfig;
                            }else{
                                currentFormItems[mastPageConfig.name] = Object.assign({},mastPageConfig,currentMastPageAttribute,{controlProps: mastPageConfig.controlProps});
                            }
                        });
                    }
                    const components = currentMastPage.components;
                    pageAttributes = currentMastPage.attributes;
                    components && components.forEach((component,index) => {
                        if("_"+component.id == selectedKey){
                            isGroup = true;
                            formLevel = "component";
                            attributeObj = component.attributes;
                            currentComponentType = component.type;
                            formConfig = getFormConfig(lang,component.type);
                        }
                    });
                }
            }
        }else{
            if(pages && pageIndex != null){
                currentPage = pages[pageIndex];
                let mastPageOptions = [];
                mastPages && mastPages.forEach((mast,index) => {
                    const mastAttributes = mast.attributes || {};
                    const {value} = mastAttributes.mastPageName || {};
                    mastPageOptions.push({
                        value: mast.id,
                        name: value || `master_${index + 1}`
                    });
                });
                if(currentPage){
                    if("current_page" == selectedKey){
                        formLevel = "page";
                        currentFormItems = currentPage.attributes;
                        const pageConfig = getPageInitConfig(lang);
                        pageConfig && pageConfig.forEach(pageConfig => {
                            if(pageConfig.isDeleted){
                                return;
                            }
                            const currentPageAttribute = currentFormItems[pageConfig.name];
                            if(!currentPageAttribute){
                                currentFormItems[pageConfig.name] = pageConfig;
                            }else{
                                currentFormItems[pageConfig.name] = Object.assign({},pageConfig,currentPageAttribute,{controlProps: pageConfig.controlProps});
                            }
                        });
                        if(currentFormItems.master){
                            const masterControlProps = currentFormItems.master.controlProps || {};
                            masterControlProps.children = mastPageOptions;
                            currentFormItems.master.controlProps = masterControlProps;
                        }
                    }
                    const components = currentPage.components;
                    pageAttributes = currentPage.attributes;
                    components && components.forEach((component,index) => {
                        if("_"+component.id == selectedKey){
                            isGroup = true;
                            formLevel = "component";
                            attributeObj = component.attributes;
                            currentComponentType = component.type;
                            formConfig = getFormConfig(lang,component.type);
                        }
                    });
                }
            }
        }
        formConfig && formConfig.forEach(item => {
            const {type} = item.controlProps || {};
            const attribute = attributeObj[item.name] || {};
            if(currentComponentType == 'pagination' && item.name == 'paginationType'){
                const {pageNum = 1,total = 1} = pageSetting || {};
                const controlProps = attribute && attribute.controlProps || {};
                controlProps.children = [{
                    value: 'normal',
                    name: pageNum
                },{
                    value: 'normalFull',
                    name: `${pageNum}/${total}`
                },{
                    value: 'pageNumShort',
                    name: lang.pageNumShort(pageNum),
                },{
                    value: 'pageNumFull',
                    name: lang.pageNumFull(pageNum,total)
                }];
                attribute.controlProps = controlProps;
            }
            if(item.name == 'DataSourceName' && item.controlType == 'select'){
                const controlProps = attribute && attribute.controlProps || {};
                controlProps.children = dataSourcesJson[type] || [];
                attribute.controlProps = controlProps;
            }
            currentFormItems[item.name] = Object.assign({},item,attribute);
        });
        return(
            <div className="v-report-set-content v-report-tool-wrapper">
                <div className="v-attribute-component-tree">
                    <Tabs activeKey={selectedTabKey} onChange={this.handleSwitchSettingTab.bind(this)}>
                        <TabPane key="components" tab={lang.component}>
                            <PageComponentsTree options={pageType == 'mastPage' ? currentMastPage : currentPage} reportAttributes={attributes} selectedKey={selectedKey}
                                                        onSelect={this.handleSelectTreeNode.bind(this)}/>
                        </TabPane>
                        <TabPane key="dataSources" tab={lang.dataSource}>
                            <ReportDataSourcesTree options={dataSources} selectedKey={selectedKey} onSelect={this.handleSelectTreeNode.bind(this)}
                                                   onAddDataSource={this.handleAddDataSourceOk.bind(this)}/>
                        </TabPane>
                    </Tabs>
                </div>
                <div className="v-attribute-component-form">
                    <AttributesForm state={state} formItems={currentFormItems} reportFormItems={attributes} dataSource={dataSource}
                                    level={formLevel} isGroup={isGroup} pageFormItems={pageAttributes} params={params} pageSetting={pageSetting}
                                    formState={selectedKey} onChange={this.handleListenCurrentFormChange.bind(this)}/>
                </div>
            </div>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {isUpdate,selectedKey,lang} = this.props;
        const {selectedTabKey} = this.state;
        return nextProps.isUpdate != isUpdate || nextState.selectedTabKey != selectedTabKey ||
            nextProps.selectedKey != selectedKey || nextProps.lang != lang;
    }

    componentWillReceiveProps(nextProps){
        const {selectedKey,reportTpl} = nextProps;
        if(selectedKey != this.props.selectedKey && selectedKey){
            const {dataSources} = reportTpl || {};
            this.setState({
                selectedTabKey: dataSources && dataSources[selectedKey] ? "dataSources" : "components"
            });
        }
    }

    handleAddDataSourceOk(dataSource){
        const {onDataChange} = this.props;
        onDataChange && onDataChange(dataSource);
    }

    handleSelectTreeNode(key,index){
        const {onTreeSelect} = this.props;
        onTreeSelect && onTreeSelect(key,index);
    }

    handleListenCurrentFormChange(formItems){
        const {onChange} = this.props;
        const {selectedTabKey} = this.state;
        onChange && onChange(formItems,selectedTabKey);
    }

    handleSwitchSettingTab(key){
        this.setState({
            selectedTabKey: key
        });
    }
}

export default reduxUtility.connectComponent({
    component: ReportParamsSetBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});