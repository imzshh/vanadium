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

class ReportParamsSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedTabKey: "components"
        };
    }

    render(){
        const {lang,state,reportTpl,pageIndex,dataSource,selectedKey,params,pageSetting} = this.props;
        const {selectedTabKey} = this.state;
        let formConfig = [];
        let pageAttributes = [];
        let dataSourceList = [];
        let currentFormItems = {};
        let formLevel = "";
        let attributeObj = {};
        let isGroup = false;
        let currentPage = null;
        let currentComponentType = null;
        const {pages,attributes,dataSources} = reportTpl || {};
        if("report_one" == selectedKey){
            currentFormItems = attributes;
            formLevel = "report";
        }
        dataSources && Object.keys(dataSources).forEach(key => {
            const {type,name} = dataSources[key];
            dataSourceList.push({value: name,name: name});
            if(key == selectedKey){
                formLevel = "dataSource";
                attributeObj = dataSources[key].attributes;
                formConfig = getDataSourceConfig(lang,type);
            }
        });
        pages && pages.forEach((page,index) => {
            if(pageIndex == index){
                if("current_page" == selectedKey){
                    formLevel = "page";
                    currentFormItems = page.attributes;
                }
                currentPage = page;
                const components = page.components;
                pageAttributes = page.attributes;
                components && Object.keys(components).forEach((componentKey,index) => {
                    const currentComponent = components[componentKey];
                    if(componentKey == selectedKey){
                        isGroup = true;
                        formLevel = "component";
                        attributeObj = currentComponent.attributes;
                        currentComponentType = currentComponent.type;
                        formConfig = getFormConfig(lang,currentComponent.type);
                    }
                });
            }
        });
        formConfig && formConfig.forEach(item => {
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
                controlProps.children = dataSourceList;
                attribute.controlProps = controlProps;
            }
            currentFormItems[item.name] = Object.assign({},item,attribute);
        });
        return(
            <div className="v-report-set-content">
                <div className="v-attribute-component-tree">
                    <Tabs activeKey={selectedTabKey} onChange={this.handleSwitchSettingTab.bind(this)}>
                        <TabPane key="components" tab={lang.component}>
                            <PageComponentsTree options={currentPage} reportAttributes={attributes} selectedKey={selectedKey}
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

    handleSelectTreeNode(key){
        const {onTreeSelect} = this.props;
        onTreeSelect && onTreeSelect(key);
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