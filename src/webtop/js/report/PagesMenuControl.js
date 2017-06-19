/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu} from 'antd';

class PagesMenuControl extends Component {

    render(){
        const {reportId,options} = this.props;
        return (
            <Menu selectedKeys={[reportId + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                {
                    options && options.map((item,index) => {
                        const {id,attributes} = item;
                        const {pageName} = attributes || {};
                        return <Menu.Item key={id}>{pageName || `page_${index}`}</Menu.Item>
                    })
                }
            </Menu>
        )
    }

    handleSelectMenuItem(e) {
        const {onOpen,options} = this.props;
        let currentIndex = null;
        options.forEach((item,index) => {
            if(item.id == e.key){
                currentIndex = index;
            }
        });
        onOpen && onOpen(e.key,currentIndex);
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