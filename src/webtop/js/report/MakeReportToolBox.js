/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import PagesMenuControl from './PagesMenuControl';
import ReportComponentListControl from './ReportComponentListControl';
import ReportMastPagesControl from './ReportMastPagesControl';
import {Tabs} from 'antd';
const TabPane = Tabs.TabPane;

class MakeReportToolBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedTabKey: 'components'
        }
    }

    render(){
        const {lang,reportTpl,pageIndex} = this.props;
        const {mastPages,pages} = reportTpl || {};
        const {selectedTabKey} = this.state;
        return (
            <div className="v-report-tool-content v-report-tool-wrapper">
                <Tabs activeKey={selectedTabKey} onChange={this.handleSwitchSettingTab.bind(this)}>
                    <TabPane key="components" tab={lang.component}>
                        <ReportComponentListControl onSelect={this.handleSelectComponent.bind(this)}/>
                    </TabPane>
                    <TabPane key="pages" tab={lang.page}>
                        <PagesMenuControl options={pages} pageIndex={pageIndex} onOpen={this.handleOpenPage.bind(this)}/>
                    </TabPane>
                    <TabPane key="mastPages" tab={lang.master}>
                        <ReportMastPagesControl mastPages={mastPages} onSelect={this.handleSelectMastPage.bind(this)} onAdd={this.handleAddMastPage.bind(this)}/>
                    </TabPane>
                </Tabs>
            </div>
        )
    }

    handleSelectComponent(component){
        const {onSet} = this.props;
        onSet && onSet(component);
    }

    handleSwitchSettingTab(key){
        this.setState({
            selectedTabKey: key
        });
    }

    handleOpenPage(index){
        const {onOpen} = this.props;
        onOpen && onOpen(index);
    }

    handleSelectMastPage(mastPage,mastPageIndex){
        const {onSelectedMastPage} = this.props;
        onSelectedMastPage && onSelectedMastPage(mastPage,mastPageIndex);
    }

    handleAddMastPage(mastPageName){
        const {onAddMastPage} = this.props;
        onAddMastPage && onAddMastPage(mastPageName);
    }
}

export default reduxUtility.connectComponent({
    component: MakeReportToolBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});