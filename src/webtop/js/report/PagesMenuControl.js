/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu} from 'antd';

class PagesMenuControl extends Component {

    render(){
        const {pageIndex,options} = this.props;
        return (
            <Menu selectedKeys={[pageIndex + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                {
                    options && options.map((item,index) => {
                        const {attributes} = item;
                        const {pageName} = attributes || {};
                        return <Menu.Item key={index}>{pageName || `page_${index}`}</Menu.Item>
                    })
                }
            </Menu>
        )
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