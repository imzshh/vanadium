/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {getFormConfig} from './reportFormConfigIndex';
import {getDataSourceConfig} from './dataSourceConfig/configIndex';
import {Tabs,Icon,Button,Form} from 'antd';
const TabPane = Tabs.TabPane;
import AttributesForm from './AttributesForm';
import PageComponentsTree from './PageComponentsTree';
import ReportDataSourcesTree from './ReportDataSourcesTree';
import FormSetControl from './FormSetControl';

class ReportParamsSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedTabKey: "components"
        };
    }

    render(){
        const {lang,component,state,reportTpl,pageId,dataSource,selectedKey,params} = this.props;
        const {selectedTabKey} = this.state;
        const {id} = component || {};
        let formConfig = [];
        let pageAttributes = [];
        let currentFormItems = [];
        let formLevel = "";
        let attributeObj = {};
        let isGroup = false;
        let currentPage = null;
        const {pages,attributes,dataSources} = reportTpl || {};
        if("report_one" == selectedKey){
            currentFormItems = attributes;
            formLevel = "report";
        }
        dataSources && Object.keys(dataSources).forEach(key => {
            const {type,name} = dataSources[key];
            if(key == selectedKey){
                formLevel = "dataSource";
                attributeObj = dataSources[key].attributes;
                formConfig = getDataSourceConfig(lang,type);
            }
        });
        pages && Object.keys(pages).forEach(pageKey => {
            const page = pages[pageKey];
            if(pageId == page.id){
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
                        if(id == selectedKey){
                            attributeObj = component.attributes;
                        }
                        formConfig = getFormConfig(lang,currentComponent.type);
                    }
                });
            }
        });
        formConfig && formConfig.forEach(item => {
            const attribute = attributeObj[item.name];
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
                                    level={formLevel} isGroup={isGroup} pageFormItems={pageAttributes} params={params}
                                    onChange={this.handleListenCurrentFormChange.bind(this)}/>
                </div>
            </div>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {isUpdate,selectedKey} = this.props;
        const {selectedTabKey} = this.state;
        return nextProps.isUpdate != isUpdate || nextState.selectedTabKey != selectedTabKey ||
            nextProps.selectedKey != selectedKey;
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