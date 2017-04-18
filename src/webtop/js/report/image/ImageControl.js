/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';

class ImageControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            imgData: ''
        };
    }

    render() {
        const {style} = this.props;
        const {imgData} = this.state;
        let defaultStyle = {
            width: 200,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        return <div style={defaultStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            <img src={'data:image/jpg;base64,' + imgData} alt="" width={defaultStyle.width}
                 height={defaultStyle.height} className="v-report-image"/>
            <input type="file" className="v-report-upload-input" onChange={this.handleUploadImageClick.bind(this)}/>
        </div>
    }

    handleSelectCurrentImageComponent(){
        const {onSet,lang} = this.props;
        onSet && onSet({});
    }

    handleUploadImageClick(e){
        e = e || window.event;
        e.preventDefault();
        let f = e.target.files[0];
        if(!f){
            return;
        }
        let reader = new FileReader();
        let self = this,ireg = /image\/.*/i;
        if(f.type && f.type.match(ireg)){
            reader.onload = (function(file) {
                return function(e) {
                    let result = this.result;
                    let data = result.substring(result.indexOf('base64,') + 7);
                    self.setState({
                        imgData: data
                    });
                };
            })(f);
            reader.readAsDataURL(f);
        }
    }
}

module.exports = ImageControl;