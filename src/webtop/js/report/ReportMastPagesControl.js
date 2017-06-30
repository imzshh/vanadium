/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Menu} from 'antd';

class ReportMastPagesControl extends Component {

    render(){
        const {mastPages,pageIndex,lang} = this.props;
        return (
            <div className="v-relative-wrapper v-report-pages-menu">
                <Button onClick={this.handleViewReportPages.bind(this)}>
                    {lang.exitMasterEditor}
                </Button>
                <Menu selectedKeys={[pageIndex + '']} onClick={this.handleSelectMastPagesMenuItem.bind(this)}>
                    {
                        mastPages && mastPages.map((item,index) => {
                            const key = index + 1;
                            const {attributes} = item;
                            const {value} = attributes && attributes.mastPageName || {};
                            const defaultMastPageName = lang.defineMastPageName(key);
                            return <Menu.Item key={index}>{value || `< ${defaultMastPageName} >`}</Menu.Item>
                        })
                    }
                </Menu>
            </div>
        )
    }

    handleViewReportPages(){
        const {onViewPages} = this.props;
        onViewPages && onViewPages();
    }

    handleSelectMastPagesMenuItem(e){
        const {onOpen} = this.props;
        let mastPageIndex = null;
        if(e.key){
            mastPageIndex = parseInt(e.key,10);
        }
        onOpen && onOpen(mastPageIndex);
    }
}

export default reduxUtility.connectComponent({
    component: ReportMastPagesControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});