/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button} from 'antd';

class PagesMenuControl extends Component {

    render(){
        const {pageIndex,options,lang} = this.props;
        return (
            <div className="v-report-pages-menu">
                <Button onClick={this.handleViewMastPages.bind(this)}>{lang.editMaster}</Button>
                <Menu selectedKeys={[pageIndex + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                    {
                        options && options.map((item,index) => {
                            const key = index + 1;
                            const {attributes} = item;
                            const {value} = attributes && attributes.pageName || {};
                            return <Menu.Item key={index}>{value || `page_${key}`}</Menu.Item>
                        })
                    }
                </Menu>
            </div>
        )
    }

    handleViewMastPages(){
        const {onViewMastPage} = this.props;
        onViewMastPage && onViewMastPage();
    }

    handleSelectMenuItem(e) {
        const {onOpen} = this.props;
        let pageIndex = null;
        if(e.key){
            pageIndex = parseInt(e.key,10);
        }
        onOpen && onOpen(pageIndex);
    }
}

export default reduxUtility.connectComponent({
    component: PagesMenuControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});