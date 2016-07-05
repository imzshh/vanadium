/**
 * Created by Administrator on 2016/6/16.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Menu} from 'antd';

class TopMenu extends Component {

    render(){
        let {data} = this.props;
        let current = this.menuCurrent();
        let menus = [];
        if(data){
            data.forEach(item => {
                let menuHtml = <Menu.Item key={item.id}><Link to={item.url}>{item.name}</Link></Menu.Item>;
                menus.push(menuHtml);
            });
        }
        return (
            <Menu selectedKeys={[current]} mode="horizontal">
                {menus}
            </Menu>
        )
    }

    componentWillMount(){
        const {data,context} = this.props;
        if(context){
            context.push(data[0].url);
        }
    }

    menuCurrent(){
        const {current,data} = this.props;
        let path = data[0].id;
        if(data){
            data.forEach(item => {
                if(current && current.indexOf(item.id) !== -1){
                    path = item.id;
                }
            });
        }
        return path;
    }
}

export default reduxUtility.connectComponent({
    component: TopMenu,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});