/**
 * Created by idas on 2016/8/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu} from 'antd';

class NavMenu extends Component {

    render(){
        let {data,current} = this.props;
        let menus = [];
        if(data){
            data.forEach(item => {
                let menuHtml = <Menu.Item key={item.id}>{item.name}</Menu.Item>;
                menus.push(menuHtml);
            });
        }
        return (
            <div className="v-div-horizontal">
                <Menu selectedKeys={[current]} mode="horizontal" className='v-navMenu-li-border' onClick={this.handleMenuClick.bind(this)}>
                    {menus}
                </Menu>
            </div>
        )
    }

    handleMenuClick(e){
        const {data,context,current} = this.props;
        if(current == e.key){
            return;
        }
        if(data){
            let url = data[0].url;
            data.forEach(item => {
                if(e.key == item.id){
                    url = item.url;
                }
            });
            context.router.push(url);
        }
    }
}

export default reduxUtility.connectComponent({
    component: NavMenu,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});